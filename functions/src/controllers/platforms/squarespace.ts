import * as express from 'express';
import axios from 'axios';
import embedsService from '../../services/embeds/embed';
import userService from '../../services/database/user';
import * as functions from 'firebase-functions';
import 'firebase-functions';
import { Embed } from '../../models/Embed';

const squarespaceConfig = {
  credentials: {
    id: functions.config().freshpopaps?.squarespace_client_id
      ? functions.config().freshpopaps?.squarespace_client_id
      : process.env.SQUARESPACE_CLIENT_ID || 'I2BNwKYQ5WlLrFBWF4jxWh9vdCnLxywK',
    secret: functions.config().freshpopaps?.squarespace_client_secret
      ? functions.config().freshpopaps?.squarespace_client_secret
      : process.env.SQUARESPACE_CLIENT_SECRET ||
        'mMvMYqJ07onCWls2WK8ZjWRSTdGfI5koNYtpKf0WuNs=',
  },
  oauthEndpoint:
    'https://login.squarespace.com/api/1/login/oauth/provider/authorize',
  tokensEndpoint:
    'https://login.squarespace.com/api/1/login/oauth/provider/tokens',
  // redirectUri: process.env.BACKEND_HOST + '/api/embed/squarespace/callback' || 'http://localhost:5001/freshpop-aps/us-central1/prod_api'+ '/api/embed/squarespace/callback',
  // redirectUri: 'http:localhost:8080/squarespace/oauth-callback', // forced to use due to settings only updatable through customer support -- also not working
  redirectUri: 'https://freshpop-aps.web.app/squarespace/oauth-callback', // forced to use due to settings only updatable through customer support
  scope: 'website.products.read',
  getProductsEndpoint: 'https://api.squarespace.com/1.0/commerce/products',
  getWebsiteIdEndPoint: 'https://api.squarespace.com/1.0/authorization/website',
};

export async function squarespaceEntry(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  const { oauthEndpoint, redirectUri, scope } = squarespaceConfig;

  const { state } = req.body;

  const url = `${oauthEndpoint}?client_id=${squarespaceConfig.credentials.id}&redirect_uri=${redirectUri}&scope=${squarespaceConfig.scope}&state=${state}`;

  res.json({ url });
}

export async function callbackSquareSpace(
  req: express.Request,
  res: express.Response
) {
  const { code, uid } = req.body;
  console.log('req.body: ', req.body);
  const { tokensEndpoint, redirectUri } = squarespaceConfig;

  try {
    const { data } = await axios.post(
      tokensEndpoint,
      {
        code,
        redirect_uri: redirectUri,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${Buffer.from(
            `${squarespaceConfig.credentials.id}:${squarespaceConfig.credentials.secret}`
          ).toString('base64')}`,
        },
      }
    );

    console.log('data: ', data);

    const embed: Partial<Embed> = {
      userId: uid,
      partner: 'squarespace',
      merchantId: data.account_id,
      accessToken: data.access_token,
      refreshToken: 'not-available',
      tokenType: data.token_type,
      tokenMetaData: {
        expiresAt: new Date().setUTCSeconds(
          new Date().getSeconds() + data.expires_in
        ),
        accessTokenExpiresAt: data.access_token_expires_at,
        sessionId: data.session_id,
        sessionExpiresAt: data.session_expires_at,
      },
    };
    await embedsService.create(embed);
    await getProducts(uid, data.access_token);

    res.json({ success: true });
  } catch (error) {
    console.error(error.data);
    res.status(500).json({ success: false, error: 'Something went wrong' });
  }
}

export async function getProducts(userId, accessToken, cursor?) {
  const { getWebsiteIdEndPoint, getProductsEndpoint } = squarespaceConfig;

  try {
    let apiHasNextPage = true;
    let apiNextPageCursor = null;
    let apiProducts = [];
    while (apiHasNextPage) {
      const {
        data: { products, hasNextPage, nextPageCursor },
      } = await axios.get(
        `${getProductsEndpoint}${cursor ? '?cursor=' + cursor : ''}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      apiHasNextPage = hasNextPage;
      apiNextPageCursor = nextPageCursor;
      apiProducts = [...apiProducts, ...products];
    }

    const { data } = await axios.get(getWebsiteIdEndPoint, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    // return res.json({ id, products })
    const user = await userService.get(userId);
    user.website = data;
    user.api = { products: apiProducts };
    console.log('products: ', apiProducts);
    user.products = apiProducts.map((product) => {
      return {
        type: 'product',
        id: product.id,
        name: product.name,
        body: product.description,
        variants: product.variants,
        link: product.url,
        price: product.pricing?.onSale
          ? product.pricing?.salePrice?.value
          : product.pricing?.basePrice?.value || 'unknown',
        currency:
          product.pricing?.basePrice?.currency || data?.currency || 'unknown',
        mainImage:
          Array.isArray(product.images) && product.images[0].link
            ? product.images[0].link
            : 'unknown', // use product.image?.url ?
        images: Array.isArray(product.images)
          ? product.images.map((image) => {
              return {
                id: image.id,
                link: image.url,
                altText: image.altText,
              };
            })
          : [],
      };
    });

    console.log('user: ', JSON.stringify(user, null, 2));
    await userService.patch(userId, user);
  } catch (error) {
    console.log(error);
  }
}
