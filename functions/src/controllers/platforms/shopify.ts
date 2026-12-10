import ShopifyService from '../../services/embeds/partners/shopify';
import { CustomRequest, FilterArray } from '../../models/types';
import * as express from 'express';
import { HmacSHA256, enc } from 'crypto-js';
import { getAdmin } from '../../services/admin';
import UserService from '../../services/database/user';
import { Embed } from '../../models/Embed';
import User from '../../models/User';

export async function addUid(req: express.Request, res: express.Response) {
  const { shop }: { shop?: string } = req.body;
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }
  try {
    if (shop) {
      const query: FilterArray[] = [
        ['shop', '==', shop],
        ['partner', '==', 'shopify'],
      ];
      const response = await ShopifyService.find(query);
      if (response.length > 0) {
        const shopifyEmbed: Partial<Embed> = response[0];
        if (!shopifyEmbed.userId) {
          shopifyEmbed.userId = userId;
          const embedId = shopifyEmbed.id;
          delete shopifyEmbed.id;
          if (embedId) ShopifyService.patch(embedId, shopifyEmbed);
        }
        return res.sendStatus(204);
      }
    }
    return res.status(400).json({ error: 'shop query param is required.' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export async function createBill(req: express.Request, res: express.Response) {
  const plan: unknown = req.query.plan;
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }
  if (!plan)
    return res.status(400).json({ error: 'plan query param is required.' });
  const prices = ['59.99', '99.99'];
  const names = ['Starter', 'Pro'];

  try {
    const query: FilterArray[] = [
      ['userId', '==', userId],
      ['partner', '==', 'shopify'],
    ];
    const response = await ShopifyService.find(query);
    if (response.length > 0) {
      const shopifyEmbed: Partial<Embed> = response[0];

      if (shopifyEmbed.accessToken && shopifyEmbed.shop && shopifyEmbed.id) {
        const resData = await ShopifyService.createAppSubscription(
          shopifyEmbed.accessToken,
          names[plan as number],
          prices[plan as number],
          'EVERY_30_DAYS',
          shopifyEmbed.shop,
          userId,
          plan as string
        );

        await ShopifyService.patch(shopifyEmbed.id, {
          billId: resData.data.appSubscriptionCreate.appSubscription.id,
        });

        return res.send({
          url: resData.data
            ? resData.data.appSubscriptionCreate.confirmationUrl
            : '',
        });
      }
    }
    return res
      .status(400)
      .json({ error: 'Shopify store is not registered on freshpop.' });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

export async function shopifyApp(req: express.Request, res: express.Response) {
  const {
    hmac,
    host,
    session,
    shop,
    timestamp,
  }: {
    hmac?: string;
    host?: string;
    session?: string;
    shop?: string;
    timestamp?: string;
  } = req.query;
  const secret = process.env.SHOPIFY_CLIENT_SECRET || '';

  console.log('shop && timestamp && hmac: ', shop && timestamp && hmac);
  if (!shop && !timestamp && !hmac) {
    return res
      .status(400)
      .json({ error: 'shop, timestamp and hmac query params are required.' });
  }

  console.log('secret: ', secret);
  if (!secret) {
    return res.status(500).json({ error: 'App secret is not available.' });
  }

  if (ShopifyService.computeHmac(req.query, secret) !== hmac) {
    console.log('hmac issues');
    return res
      .status(500)
      .json({ error: 'Request is not generated from shopify.' });
  } else if (shop) {
    console.log('shop: ', shop);
    const query: FilterArray[] = [
      ['shop', '==', shop],
      ['partner', '==', 'shopify'],
    ];
    const response = await ShopifyService.find(query);
    console.log('response: ', response);

    if (response.length <= 0) {
      await ShopifyService.create({
        partner: 'shopify',
        shop,
      } as Partial<Embed>);
    }

    const shopifyEmbed: Partial<Embed> = response.length > 0 ? response[0] : {};
    console.log('shopifyEmbed: ', shopifyEmbed);
    if (shopifyEmbed.accessToken) {
      console.log('session: ', session);
      if (session && shopifyEmbed.shop) {
        console.log('here');
        const htmlResponse = await ShopifyService.htmlResponse(
          hmac,
          host,
          session,
          shop,
          secret
        );
        console.log('htmlResponse: ', htmlResponse);
        res.set({
          'Content-Type': 'text/html',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': true,
        });
        return res.send(htmlResponse);
      } else if (shopifyEmbed.shop) {
        return res.redirect(
          `https://${shopifyEmbed.shop}/admin/apps/freshpop-auto-pilot-socials`
        );
      }
    } else {
      console.log('not here');
      ShopifyService.shop = shop.split('.')[0];
      console.log('shop.split: ', shop.split('.')[0]);
      const uri = await ShopifyService.getGrantbyUser('freshpop');
      console.log('uri: ', uri);
      return res.redirect(uri);
    }
  }
  return res.status(500).json({ error: 'Internal server error.' });
}

export async function callbackShopify(
  req: express.Request,
  res: express.Response
) {
  let message = '';
  try {
    if (!ShopifyService.checkQueryParms(req.query))
      return res.status(500).json({ error: 'Some params are missing' });
    const secret = process.env.SHOPIFY_CLIENT_SECRET || '';
    if (secret === '') {
      return res.status(500).json({ error: 'App secret is not available.' });
    }
    const {
      hmac,
      shop,
      code,
    }: { hmac?: string; shop?: string; code?: string } = req.query;
    if (ShopifyService.computeHmac(req.query, secret) !== hmac) {
      message =
        'Request is not generated from a valid source. Remove app from shopify Apps and try again.';
    } else if (code && shop) {
      message = 'Authorization successful, Shopify successfully embeded.';
      try {
        const query: FilterArray[] = [
          ['shop', '==', shop],
          ['partner', '==', 'shopify'],
        ];
        const response: Partial<Embed>[] = await ShopifyService.find(query);
        const previousEmbedData = response[0];
        if (previousEmbedData.shop && previousEmbedData.id) {
          ShopifyService.shop = previousEmbedData.shop.split('.')[0];
          const embedData = await ShopifyService.accessToken(code, '');
          const uninstallWebhook =
            await ShopifyService.registerUninstallWebhook(
              embedData.accessToken,
              previousEmbedData.shop.split('.')[0]
            );
          previousEmbedData.accessToken = embedData.accessToken;
          previousEmbedData.webhook = uninstallWebhook;
          const embedId = previousEmbedData.id;
          delete previousEmbedData.id;
          await ShopifyService.patch(embedId, previousEmbedData);
        }
      } catch (error) {
        message =
          'Authentication error, Remove app from shopify Apps and try again.';
        console.log(error);
      }
    }
  } catch (error) {
    message =
      'Internal server error, Remove app from shopify Apps and try again.';
    console.log(error);
  }
  console.log(message);
  return res.redirect(
    `https://${req.query.shop}/admin/apps/freshpop-auto-pilot-socials`
  );
}

export async function shopifyRefresh(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }
  const query: FilterArray[] = [
    ['userId', '==', userId],
    ['partner', '==', 'shopify'],
  ];
  ShopifyService.find(query)
    .then((response: Embed[]) => {
      let exist = false;
      let shopName = '';
      if (response.length > 0) {
        const shopifyEmbed = response[0];
        exist = shopifyEmbed.accessToken ? true : false;
        shopName = shopifyEmbed.shop;
      }
      return res.json({
        exist,
        shop: shopName,
      });
    })
    .catch((err: Error) => {
      console.log('err: ', err);
      return res.status(500).json({ error: 'Internal Server Error.' });
    });
}

export async function uninstallShopify(
  req: CustomRequest,
  res: express.Response
) {
  try {
    const topic = req.get('X-Shopify-Topic');
    const hmac = req.get('X-Shopify-Hmac-Sha256');
    const shop = req.get('X-Shopify-Shop-Domain');
    const bodyStr = req.rawBody.toString('utf8');
    const secret = process.env.SHOPIFY_CLIENT_SECRET || '';
    if (secret === '') {
      console.log('error: ', 'Client secret is not available.');
      return res.sendStatus(500);
    }
    const expected = HmacSHA256(bodyStr, secret).toString(enc.Base64);
    if (hmac !== expected) {
      console.log('error: ', 'Computed hmac does not match');
      return res
        .status(500)
        .json({ error: 'Request is not generated from shopify' });
    }
    if (topic !== 'app/uninstalled') {
      console.log('error: ', 'Topic is not uninstall.');
      return res.status(500).json({ error: 'Topic is not uninstall.' });
    }
    if (shop) {
      const query: FilterArray[] = [
        ['shop', '==', shop],
        ['partner', '==', 'shopify'],
      ];
      const response = await ShopifyService.find(query);
      if (response.length > 0) {
        for (const shopifyEmbed of response) {
          await ShopifyService.remove(shopifyEmbed.id);
        }
      }
      const secret = process.env.SHOPIFY_CLIENT_SECRET || '';
      if (secret) {
        const uid = HmacSHA256(shop, secret).toString(enc.Hex);
        await getAdmin().auth().deleteUser(uid);
        await UserService.remove(uid);
      }
      return res.sendStatus(200);
    }
    return res.status(200).json({ error: 'Shop param is missing' });
  } catch (error) {
    console.log(error);
    return res.status(200).json({ error: 'Internal server error.' });
  }
}

export async function savePlan(req: express.Request, res: express.Response) {
  const {
    hmac,
    shop,
    planId,
  }: { hmac?: string; shop?: string; planId?: string } = req.query;
  if (hmac && shop && planId) {
    const secret = process.env.SHOPIFY_CLIENT_SECRET || '';
    if (!shop && !hmac && !secret) {
      console.log('Shop, Hmac and secret are required');
    }
    const computedHmac = HmacSHA256(shop, secret).toString(enc.Hex);
    if (computedHmac == hmac) {
      const query: FilterArray[] = [
        ['shop', '==', shop],
        ['partner', '==', 'shopify'],
      ];
      const response: Partial<Embed>[] = await ShopifyService.find(query);
      if (response.length > 0) {
        const shopifyEmbed = response[0];
        if (
          shopifyEmbed.billId &&
          shopifyEmbed.userId &&
          shopifyEmbed.accessToken &&
          shopifyEmbed.shop
        ) {
          const products = await ShopifyService.combineData(
            '/admin/api/2021-04/products.json',
            shopifyEmbed.accessToken,
            shopifyEmbed.shop,
            'products'
          );
          const blogs = await ShopifyService.combineData(
            '/admin/api/2021-04/blogs.json',
            shopifyEmbed.accessToken,
            shopifyEmbed.shop,
            'blogs'
          );
          const data: Partial<User> = {
            type: 'shopify',
            shop:
              undefined !== shopifyEmbed.shop ? shopifyEmbed.shop : 'unknown',
            plan: {
              id: planId,
              subscriptionDate: new Date(),
              provider: 'shopify',
            },
            api: {
              products,
              blogs,
            },
            blogs: Array.isArray(blogs)
              ? blogs.map((blog) => {
                  return {
                    type: 'blog',
                    id: blog.id,
                    name: blog.title,
                    body: blog.handle,
                    link:
                      undefined !== shop ? `${shop}/blogs/${blog.handle}` : '',
                  };
                })
              : [],
            products: Array.isArray(products)
              ? products.map((product) => {
                  return {
                    type: 'product',
                    id: product.id,
                    name: product.title,
                    body: product.body_html,
                    link:
                      undefined !== shop
                        ? `${shop}/products/${product.handle}`
                        : '',
                    mainImage: product.image.src,
                    images: product.images.map((image) => {
                      return {
                        id: image.id,
                        link: image.src,
                      };
                    }),
                  };
                })
              : [],
          };
          await UserService.patch(shopifyEmbed.userId, data);
        }
      }
    } else {
      console.log('hamac is not correct.');
    }
    return res.redirect(
      `https://${shop}/admin/apps/freshpop-auto-pilot-socials`
    );
  }
}
