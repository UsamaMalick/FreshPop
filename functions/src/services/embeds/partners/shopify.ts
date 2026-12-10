// shopify authentication calls (using OAuthauthentication.ts) + platform specifc functions and calls
import axios, { AxiosRequestConfig } from 'axios';
import {
  setupClient,
  getAuthorizationUri,
  getAccessToken,
} from '../OAuthentication';
import FirestoreService from '../../database/firestore';
import OAuth2AccessTokenConfig from '../../../models/OAuth2/OAuth2AccessTokenConfig';
import { FilterQuery, isAxiosResponse } from '../../../models/types';
import { HmacSHA256, enc } from 'crypto-js';
import { getAdmin } from '../../admin';
import { Embed } from '../../../models/Embed';
import OAuthAuthorizeUrlConfig from '../../../models/OAuth2/OAuthAuthorizeUrlConfig';
import OAuthClientConfig from '../../../models/OAuth2/OAuthClientConfig';

class Service {
  clientConfig: Partial<OAuthClientConfig>;
  _shop: string;
  db: any;

  constructor(collection: string, shop: string) {
    this._shop = shop;
    this.db = new FirestoreService(collection);
    this.clientConfig = {
      client: {
        id: process.env.SHOPIFY_CLIENT_ID || 'f7b7f4778c5304a478d3226252e2dc15',
        secret:
          process.env.SHOPIFY_CLIENT_SECRET || '',
      },
      auth: {
        authorizeHost: `https://${this._shop}.myshopify.com`,
        authorizePath: '/admin/oauth/authorize',
        tokenHost: `https://${this._shop}.myshopify.com`,
        tokenPath: '/admin/oauth/access_token',
      },
    };
  }

  get shop(): string {
    return this._shop;
  }

  set shop(value: string) {
    this._shop = value;
  }

  async getGrantbyUser(userId?: string) {
    if (
      this.clientConfig.client &&
      this.clientConfig.auth &&
      this.clientConfig.client.id &&
      this.clientConfig.client.secret
    ) {
      this.clientConfig.auth.authorizeHost = `https://${this._shop}.myshopify.com`;
      this.clientConfig.auth.tokenHost = `https://${this._shop}.myshopify.com`;

      const client = setupClient(this.clientConfig);
      const redirectHost =
        process.env.BACKEND_HOST ||
        'https://us-central1-freshpop-aps.cloudfunctions.net/prod_api';

      const authorizationCodeConfig: Partial<OAuthAuthorizeUrlConfig> = {
        redirect_uri: `${redirectHost}/api/embed/shopify/callback`,
        scope:
          'read_products,read_product_listings,unauthenticated_read_content,read_content',
        state: userId ? userId : '',
      };

      const authorizationUri = getAuthorizationUri(
        client,
        authorizationCodeConfig
      );
      console.log('authorizationUri: ', authorizationUri);
      return authorizationUri;
    } else {
      console.log(
        'Error (getGrantbyUser), Shopify client id and secret environment variables are required.'
      );
      return new Error('Id and secret is required');
    }
  }

  async accessToken(code: string, userId: string) {
    if (
      process.env.SHOPIFY_CLIENT_ID &&
      process.env.SHOPIFY_CLIENT_SECRET &&
      this.clientConfig.auth
    ) {
      this.clientConfig.auth.authorizeHost = `https://${this._shop}.myshopify.com`;
      this.clientConfig.auth.tokenHost = `https://${this._shop}.myshopify.com`;

      const client = setupClient(this.clientConfig);

      const config: Partial<OAuth2AccessTokenConfig> = {
        code,
        client_id: process.env.SHOPIFY_CLIENT_ID,
        client_secret: process.env.SHOPIFY_CLIENT_SECRET,
      };

      try {
        const data = await getAccessToken(client, config);
        const embedData: Partial<Embed> = {
          partner: 'shopify',
          accessToken: data.token.access_token,
          userId,
        };
        return embedData;
      } catch (error) {
        return error;
      }
    } else {
      console.log(
        'Error (accessToken), Shopify client id and secret environment variables are required.'
      );
      return new Error('Id and secret is required');
    }
  }

  async combineData(
    endpoint: string,
    accessToken: string,
    shop: string,
    key: string
  ) {
    let instances: any[] = [];
    const url = `https://${shop.split('.')[0]}.myshopify.com${endpoint}`;
    const countUrl = `https://${
      shop.split('.')[0]
    }.myshopify.com/admin/api/2021-04/${key}/count.json`;

    const count = (await this.fetchData(countUrl, accessToken)).data['count'];
    if (count > 0) {
      let response = await this.fetchData(url, accessToken);

      if (isAxiosResponse(response)) {
        instances = [...instances, ...response.data[key]];

        while (instances.length < count && response.headers['link']) {
          const next = response.headers['link'].split('<')[1].split('>')[0];

          response = await this.fetchData(next, accessToken);
          if (isAxiosResponse(response)) {
            instances = [...instances, ...response.data[key]];
          }
        }
      }
    }

    return instances;
  }

  async fetchData(url: string, accessToken: string) {
    try {
      const config: AxiosRequestConfig = {
        headers: {
          'X-Shopify-Access-Token': `${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          limit: 100,
        },
      };
      const response = await axios.get(url, config);
      return response;
    } catch (error) {
      console.log('error: ', error);
      return error;
    }
  }

  async registerUninstallWebhook(accessToken: string, shop: string) {
    try {
      const url = `https://${shop}.myshopify.com/admin/api/2021-04/webhooks.json`;
      const config = {
        headers: {
          'X-Shopify-Access-Token': `${accessToken}`,
          'Content-Type': 'application/json',
        },
      };
      const host =
        process.env.BACKEND_HOST ||
        'https://us-central1-freshpop-aps.cloudfunctions.net/prod_api';
      const data = {
        webhook: {
          topic: 'app/uninstalled',
          address: `${host}/api/embed/shopify/uninstall`,
          format: 'json',
        },
      };
      const response = await axios.post(url, data, config);
      return response.data.webhook.id;
    } catch (error) {
      console.log('error: ', error.response);
      throw new Error('An error occured during shopify uninstall webhook.');
    }
  }

  async createAppSubscription(
    accessToken: string,
    name: string,
    price: string,
    type: string,
    shop: string,
    hmac: string,
    planId: string
  ) {
    try {
      const url = `https://${shop}/admin/api/2021-07/graphql.json`;
      const config = {
        headers: {
          'X-Shopify-Access-Token': `${accessToken}`,
          'Content-Type': 'application/graphql',
        },
      };
      const host =
        process.env.BACKEND_HOST ||
        'https://us-central1-freshpop-aps.cloudfunctions.net/prod_api';
      const data = `
        mutation {
          appSubscriptionCreate(
            name: "${name}"
            trialDays: 45
            returnUrl: "${host}/api/embed/shopify/confirmbill?hmac=${hmac}&shop=${shop}&planId=${planId}"
            test: true
            lineItems: [{
              plan: {
                appRecurringPricingDetails: {
                  price: { amount: ${price}, currencyCode: USD }
                  interval: ${type}
                }
              }
            }]
          ) {
            userErrors {
              field
              message
            }
            confirmationUrl
            appSubscription {
              id
            }
          }
        }
        `;
      const response = await axios.post(url, data, config);
      return response.data;
    } catch (error) {
      console.log('error: ', error.response);
      return new Error('An error occured during upserting snippet.');
    }
  }

  computeHmac(query: any, secret: string) {
    delete query.hmac;
    const str: string[] = [];
    for (const p in query)
      if (Object.prototype.hasOwnProperty.call(query, p))
        str.push(p + '=' + query[p]);
    const queryStr = str.join('&');
    const computedHmac = HmacSHA256(queryStr, secret).toString(enc.Hex);
    return computedHmac;
  }

  async htmlResponse(
    hmac: string,
    host: string,
    session: string,
    shop: string,
    secret: string
  ) {
    const targetHost = process.env.FRONTEND_HOST || 'http://localhost:8080';
    const uid = HmacSHA256(shop, secret).toString(enc.Hex);
    const token = await getAdmin().auth().createCustomToken(uid);
    const url = `${targetHost}/shopify?token=${token}&shop=${shop}&hmac=${hmac}&host=${host}&session=${session}`;
    return Buffer.from(`
    <html>
      <head>
        <title>Freshpop Shopify</title>
        <meta http-equiv = "refresh" content = " 1 ; url = ${url}"/>
      </head>
      <body>
        <h1>Loading App.<h1>
      </body>
    </html>
    `);
  }

  checkQueryParms(query: any): boolean {
    let flag = true;
    const {
      hmac,
      code,
      shop,
      timestamp,
    }: {
      shop?: string;
      timestamp?: string;
      hmac?: string;
      code?: string;
    } = query;
    let missingParam = '';
    if (!hmac) {
      missingParam = 'HMAC';
      flag = false;
    }
    if (!shop) {
      missingParam = 'shop';
      flag = false;
    }
    if (!code) {
      missingParam = 'code';
      flag = false;
    }
    if (!timestamp) {
      missingParam = 'timestamp';
      flag = false;
    }
    if (missingParam != '') {
      console.log(
        `error: ', '${missingParam} is not given in the query param.`
      );
    }
    return flag;
  }

  create(data: Partial<Embed>) {
    return this.db.create(data);
  }

  find(query: FilterQuery) {
    if (!query) {
      return this.db.find();
    }
    return this.db.find(query);
  }

  get(id: string) {
    return this.db.get(id);
  }

  patch(id: string, data: Partial<Embed>) {
    return this.db.patch(id, data);
  }

  remove(id: string) {
    return this.db.remove(id);
  }
}

const ShopifyUpService = new Service('embeds', '');
export default ShopifyUpService;
