import * as express from 'express';
import { FilterArray } from '../models/types';
import GDPRShopRedact from '../models/shopify/gdprShopRedact';
import GDPRDataRequest from '../models/shopify/gdprDataRequest';
import GDPRCustomerRedact from '../models/shopify/gdprCustomerRedact';
import FirestoreService from '../services/database/firestore';
import { Embed } from '../models/Embed';
import { EmailTemplates } from '../models/notifications/EmailTemplates';
import { sendEmail } from '../services/notifications/sendGridService';
import transFormAccounts from '../util/transFormAccounts';
const embedsDb: FirestoreService = new FirestoreService('embeds');
const usersDb: FirestoreService = new FirestoreService('users');
const postsDb: FirestoreService = new FirestoreService('posts');
const scheduleDb: FirestoreService = new FirestoreService('schedule');
const templateDb: FirestoreService = new FirestoreService('template');
const deletionsDb: FirestoreService = new FirestoreService('deletions');
const dataRequestDb: FirestoreService = new FirestoreService('data-request');

export async function shopifyCustomerDataRequest(
  req: express.Request,
  res: express.Response
) {
  const dataRequest: GDPRDataRequest = req.body as GDPRDataRequest;
  console.log('dataRequest: ', dataRequest);
  const embedData = await embedsDb.find([
    'shop',
    '==',
    dataRequest.shop_domain,
  ]);
  if (embedData.length === 0) {
    res.sendStatus(203).json({ success: false });
  }

  const embed = embedData[0];
  const user = await usersDb.get(embed.userId);
  const accountList = transFormAccounts(user.accounts);
  try {
    await sendEmail({
      email: dataRequest.customer.email,
      subject: 'Your Auto Pilot Socials Data',
      template: EmailTemplates.shopifyDataRequest,
      data: {
        shop: dataRequest.shop_domain,
        shopOwner: user.shopOwner,
        email: user.email,
        name: user.name,
        province: user.province,
        country: user.country,
        address1: user.address1,
        zip: user.zip,
        city: user.city,
        accounts:
          accountList.length > 0
            ? accountList.map((account) => {
                return {
                  platform: account.accountType,
                  username: account.username,
                };
              })
            : [],
      },
    });

    await dataRequestDb.create(dataRequest);
    res.sendStatus(200).json({ success: true });
  } catch (err) {
    console.error('shopifyCustomerDataRequest error', err);
    res.sendStatus(500).json({ success: false });
  }
}
export async function shopifyCustomerRedact(
  req: express.Request,
  res: express.Response
) {
  const customerRedactPayLoad: GDPRCustomerRedact =
    req.body as GDPRCustomerRedact;
  try {
    await removeShopData(
      customerRedactPayLoad.shop_domain,
      customerRedactPayLoad
    );
    res.sendStatus(200).json({ success: true });
  } catch (err) {
    console.error('shopifyCustomerRedact error', err);
    res.sendStatus(500).json({ success: false });
  }
}
export async function shopifyShopRedact(
  req: express.Request,
  res: express.Response
) {
  const shopRedactPayLoad: GDPRShopRedact = req.body as GDPRShopRedact;
  try {
    await removeShopData(shopRedactPayLoad.shop_domain, shopRedactPayLoad);
    res.sendStatus(200).json({ success: true });
  } catch (err) {
    console.error('shopifyShopRedact error', err);
    res.sendStatus(500).json({ success: false });
  }
}

async function removeShopData(
  shopDomain: string,
  payload: GDPRCustomerRedact | GDPRShopRedact
): Promise<void> {
  // Get userid
  const userQuery: FilterArray[] = [
    ['shop', '==', shopDomain],
    ['partner', '==', 'shopify'],
  ];
  const userData = await embedsDb.find(userQuery);
  if (userData.length === 0) {
    return;
  }
  const user: Partial<Embed> = userData[0];
  const userId = user.userId;
  if (undefined === userId || undefined === user.id) {
    return;
  }

  const posts = await postsDb.find(['userId', '==', userId]);
  const templates = await templateDb.find(['userId', '==', userId]);
  const scheduleItems = await scheduleDb.find(['userId', '==', userId]);

  await Promise.all([
    ...scheduleItems.map((scheduleItem) => scheduleDb.remove(scheduleItem.id)),
    ...templates.map((template) => templateDb.remove(template.id)),
    ...posts.map((post) => postsDb.remove(post.id)),
    deletionsDb.create(payload),
    embedsDb.remove(user.id),
    usersDb.remove(userId),
  ]);
  return;
}
