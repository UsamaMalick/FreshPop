import * as express from 'express';
import { Embed } from '../../models/Embed';
import { HmacSHA256, enc } from 'crypto-js';
import { FilterArray } from '../../models/types';
import EmbedsService from '../../services/embeds/embed';
import easyStoreService from '../../services/embeds/partners/easyStore';
import embedsService from '../../services/embeds/embed';
import userService from '../../services/database/user';
import { getAdmin } from '../../services/admin';

export async function easystoreEntry(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  const { shop }: { shop?: string } = req.body;
  console.log('get s userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  //     Check if shop exists
  const query: FilterArray[] = [
    ['shop', '==', shop],
    ['partner', '==', 'easystore'],
  ];
  const response = await EmbedsService.find(query);
  if (undefined === response[0]) {
    const embed: Partial<Embed> = {
      userId: userId,
      partner: 'easystore',
      shop,
    };
    await easyStoreService.create(embed);
  }

  const url = await easyStoreService.getGrantbyUser();
  return res.json({ success: true, url });
}

export async function callbackEasyStore(
  req: express.Request,
  res: express.Response
) {
  let message = '';
  const targetHost = process.env.FRONTEND_HOST || 'http://localhost:8080';
  try {
    const checkPassed = checkQueryParms(req.query);
    if (!checkPassed) {
      res.send(500);
    }
    const secret = process.env.EASYSTORE_CLIENT_SECRET || '';
    if (secret === '') {
      console.log('error: ', 'Client secret is not available.');
      res.sendStatus(500);
    }
    const {
      hmac,
      shop,
      code,
    }: { hmac?: string; shop?: string; code?: string } = req.query;
    delete req.query.hmac;
    const str: string[] = [];
    for (const p in req.query)
      if (Object.prototype.hasOwnProperty.call(req.query, p)) {
        const dum = p + '=' + req.query[p];
        str.push(dum);
      }
    const queryStr = str.join('&');
    const computedHmac = HmacSHA256(queryStr, secret).toString(enc.Hex);
    if (computedHmac !== hmac) {
      message =
        'Request is not generated from a valid source. Remove app from easyStore Apps and try again.';
    } else if (code && shop) {
      message = 'Authorization successful, easyStore successfully embeded.';
      try {
        console.log('shop: ', shop);
        const query: FilterArray[] = [
          ['shop', '==', shop],
          ['partner', '==', 'easystore'],
        ];
        const response = await EmbedsService.find(query);

        if (undefined === response[0] || undefined === response[0].userId) {
          return res.json({ success: false, message: 'can\'t find shop' });
        }
        const embed = response[0];
        const user = await userService.get(response[0].userId);

        const embedData = await easyStoreService.accessToken(code, shop);

        // Get store data
        const storeData = await easyStoreService.getStoreData(
          embedData.accessToken,
          shop
        );
        user.store = storeData.store;
        user.storeEmail = storeData.store.email;

        // Get products
        const products = await easyStoreService.getProductData(
          embedData.accessToken,
          shop
        );
        user.api = { products };
        user.products = Array.isArray(products)
          ? products.map((product) => {
              return {
                type: 'product',
                id: product.id,
                name: product.name,
                body: product.body_html,
                variants: product.variants,
                // link: // ToDo: find url
                mainImage:
                  undefined !== product.images[0]
                    ? product.images[0].url
                    : 'unknown',
                images: product.images.map((image) => {
                  return {
                    id: image.id,
                    link: image.url,
                  };
                }),
              };
            })
          : [];
        await userService.patch(user.id, user);
        await embedsService.patch(embed.id, {
          ...embed,
          accessToken: embedData.accessToken,
        });

        const uninstallWebhook = await easyStoreService.uninstall(
          embedData.accessToken,
          shop
        );
        await saveData(embedData, uninstallWebhook, shop);
      } catch (error) {
        message =
          'Authentication error, Remove app from easyStore Apps and try again.';
      }
    }
  } catch (error) {
    message =
      'Internal server error, Remove app from easyStore Apps and try again.';
  }
  res.set({
    'Content-Type': 'text/html',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Credentials': true,
  });
  res.send(
    Buffer.from(`
      <html>
        <head>
          <title>EasyStore Authentication</title>
        </head>
        <body>
          <script> 
          window.close();
            if (window.opener) {
              // send them to the opening window
              window.opener.postMessage('${message}', '${targetHost}');
              // close the popup
              window.close();
            }
          </script>
        </body>
      </html>
    `)
  );
  // console.log('message: ', message);
  // res.redirect(targetHost);
}

export async function shopExistsEasyStore(
  req: express.Request,
  res: express.Response
) {
  console.log('req.body: ', req.body);
  console.log('req.query: ', req.query);

  const shop = req.body.shop;
  if (undefined === shop) {
    res.sendStatus(400).json({ message: 'missing shop' });
  }

  const query: FilterArray[] = [
    ['shop', '==', shop],
    ['partner', '==', 'easystore'],
  ];
  easyStoreService
    .find(query)
    .then((response: Partial<Embed>[]) => {
      let exist = false;
      let shop = '';
      if (response.length > 0) {
        const easyStoreEmbed = response[0];
        exist = easyStoreEmbed.accessToken ? true : false;
        shop = easyStoreEmbed.shop ? easyStoreEmbed.shop : '';
      }
      res.json({
        exist,
        shop,
      });
    })
    .catch((err: Error) => {
      console.log('err: ', err);
      res.sendStatus(500);
    });
}

export async function uninstallEasyStore(
  req: express.Request,
  res: express.Response
) {
  try {
    const hmac = req.get('EasyStore-Hmac-SHA256');
    const body = await res.locals.rawBody;
    const bodyStr = body.toString();
    const secret = process.env.EASYSTORE_CLIENT_SECRET || '';
    if (secret === '') {
      console.log('error: ', 'Client secret is not available.');
      res.sendStatus(500);
    }
    const expected = HmacSHA256(bodyStr, secret).toString(enc.Hex);
    if (hmac !== expected) {
      console.log('error: ', 'Computed hmac does not match');
      res.sendStatus(500);
    }
    if (req.body.success) {
      const query: FilterArray[] = [
        ['shop', '==', req.body.shop],
        ['partner', '==', 'easystore'],
      ];
      const response = await easyStoreService.find(query);
      if (response.length > 0) {
        for (const easyStoreEmbed of response) {
          await Promise.all([
            easyStoreService.remove(easyStoreEmbed.id),
            getAdmin().auth().deleteUser(easyStoreEmbed.userId),
          ]);
        }
      }
      res.sendStatus(200);
    }
  } catch (error) {
    console.log(error);
    res.sendStatus(400);
  }
}

function checkQueryParms(query: any): boolean {
  let flag = true;
  const {
    code,
    host_url,
    hmac,
    timestamp,
    shop,
  }: {
    code?: string;
    host_url?: string;
    hmac?: string;
    timestamp?: string;
    shop?: string;
  } = query;
  if (!hmac) {
    console.log('error: ', 'HMAC is not given in the query param.');
    flag = false;
  }

  if (!shop) {
    console.log('error: ', 'shop is not given in the query param.');
    flag = false;
  }

  if (!code) {
    console.log('error: ', 'code is not given in the query param.');
    flag = false;
  }

  if (!host_url) {
    console.log('error: ', 'host_url is not given in the query param.');
    flag = false;
  }

  if (!timestamp) {
    console.log('error: ', 'timestamp is not given in the query param.');
    flag = false;
  }
  return flag;
}

async function saveData(
  embedData: Embed,
  uninstallWebhook: string,
  shop: string
) {
  const queryShop: FilterArray[] = [
    ['shop', '==', embedData.shop],
    ['partner', '==', 'easystore'],
  ];
  const responseShop: Partial<Embed>[] = await easyStoreService.find(queryShop);

  const queryEmail: FilterArray[] = [
    ['email', '==', embedData.email],
    ['partner', '==', 'easystore'],
  ];
  const responseEmail: Partial<Embed>[] = await easyStoreService.find(
    queryEmail
  );
  if (responseShop.length > 0 || responseEmail.length > 0) {
    const previousEmbedData =
      responseShop.length > 0 ? responseShop[0] : responseEmail[0];
    if (previousEmbedData.userId && previousEmbedData.id) {
      previousEmbedData.webhook = uninstallWebhook;
      previousEmbedData.accessToken = embedData.accessToken;
      previousEmbedData.shop = shop;
      previousEmbedData.email = embedData.email;
      const embedId = previousEmbedData.id;
      delete previousEmbedData.id;
      await easyStoreService.patch(embedId, previousEmbedData);
    }
  }
}
