import axios from 'axios';
import { Embed } from '../../../models/Embed';
import { FilterQuery } from '../../../models/types';
import FirestoreService from '../../database/firestore';

class Service {
  db: any;
  easyStoreClientId: string;
  easyStoreClientSecret: string;
  freshPopBackEndHost: string;

  constructor(collection: string) {
    this.db = new FirestoreService(collection);
    this.easyStoreClientId =
      process.env.EASYSTORE_CLIENT_ID || 'app3d9dcc9b7949109e';
    this.easyStoreClientSecret =
      process.env.EASYSTORE_CLIENT_SECRET || '0b9021d17e81531faaa15e1047d238bd';
    this.freshPopBackEndHost =
      process.env.FRESH_POP_BACKEND_HOST ||
      'http://localhost:5001/freshpop-aps/us-central1/prod_api';
  }

  async getGrantbyUser() {
    if (this.easyStoreClientId) {
      const client_id = this.easyStoreClientId;
      const scopes = 'read_products';
      const host = this.freshPopBackEndHost || 'http://localhost:5000';

      const redirect_uri = `${host}/api/embed/easystore/callback`;

      return `https://admin.easystore.co/oauth/authorize?app_id=${client_id}&scope=${scopes}&redirect_uri=${redirect_uri}`;
    } else {
      console.log(
        'Error, Easystore client id and secret environment variables are required.'
      );
      throw new Error('Id and secret is required');
    }
  }

  async accessToken(code: string, shop: string) {
    if (this.easyStoreClientId && this.easyStoreClientSecret) {
      const url = `https://${shop}/api/3.0/oauth/access_token.json`;
      const data = {
        client_id: this.easyStoreClientId,
        client_secret: this.easyStoreClientSecret,
        code,
      };
      try {
        const response = await axios.post(url, data);
        const embedData: Partial<Embed> = {
          partner: 'easystore',
          accessToken: response.data.access_token,
          shop,
        };
        return embedData;
      } catch (error) {
        return error;
      }
    } else {
      console.log(
        'Error, Easystore client id and secret environment variables are required.'
      );
      throw new Error('Id and secret is required');
    }
  }

  async getStoreData(accessToken: string, shop: string) {
    const url = `https://${shop}/api/3.0/store.json`;
    const config = {
      headers: {
        'Easystore-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    };
    try {
      const response = await axios.get(url, config);
      return response.data;
    } catch (error) {
      console.log('error: ', error.response);
      throw new Error('An error occured during store data api.');
    }
  }

  async getProductData(accessToken: string, shop: string) {
    const url = `https://${shop}/api/3.0/products.json`;
    const config = {
      headers: {
        'Easystore-Access-Token': accessToken,
        'Content-Type': 'application/json',
      },
    };

    try {
      let products = [];
      const initialProducts = await axios.get(url + '?page=1', config);
      const pageCount = initialProducts.data.page_count;

      if (undefined === pageCount) {
        return console.error('pageCount is undefined');
      }

      products = initialProducts.data.products;
      if (pageCount > 1) {
        for (let i = 1; i < pageCount; i++) {
          const additionalProducts = await axios.get(
            url + '?page=' + (i + 1),
            config
          );

          products = [...products, ...additionalProducts.data.products];
        }
      }

      return products;
    } catch (error) {
      console.log('error: ', error.response);
      throw new Error('An error occured during store data api.');
    }
  }

  // async upsertScript(
  //   accessToken: string,
  //   gameID: string,
  //   type: string,
  //   shop: string
  // ) {
  //   try {
  //     const url = `https://${shop}/api/3.0/script_tags.json`;
  //     const config = {
  //       headers: {
  //         'Easystore-Access-Token': accessToken,
  //         'Content-Type': 'application/json',
  //       },
  //     };
  //     const data = {
  //       script_tag: {
  //         src: `https://freshpop-static.web.app/${type}/assets/js/main.js?gameID=${gameID}`,
  //         event: 'onload',
  //       },
  //     };
  //     const response = await axios.post(url, data, config);
  //     return response.data;
  //   } catch (error) {
  //     console.log('error: ', error.response);
  //     return new Error('An error occured during upserting snippet.');
  //   }
  // }

  // addScriptToEmbed(previousScripts: any, newScript: any, embedId: string) {
  //   const scriptsOnSite = previousScripts ? previousScripts : [];
  //   scriptsOnSite.push(newScript);
  //   const data: Partial<Embed> = {
  //     scripts: scriptsOnSite,
  //   };
  //   return this.patch(embedId, data);
  // }

  async uninstall(accessToken: string, shop: string) {
    try {
      const url = `https://${shop}/api/3.0/webhooks.json`;
      const config = {
        headers: {
          'Easystore-Access-Token': accessToken,
          'Content-Type': 'application/json',
        },
      };
      const host = this.freshPopBackEndHost || 'http://localhost:5000';
      const data = {
        webhook: {
          topic: 'app/uninstall',
          url: `${host}/api/embed/easystore/uninstall`,
        },
      };
      const response = await axios.post(url, data, config);
      return response.data.webhook.id;
    } catch (error) {
      console.log('error: ', error.response);
      throw new Error('An error occured during upserting snippet.');
    }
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

const easyStoreService = new Service('embeds');

export default easyStoreService;
