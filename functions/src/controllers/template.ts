import * as express from 'express';

import template from '../services/database/template';
import Template from '../models/Template';
import SocialAccountTypes from '../models/socials/SocialAccountTypes';

export async function getTemplate(req: express.Request, res: express.Response) {
  const userId: string = res.locals.userId;
  console.log('get t userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  try {
    const templates = await template.find(['userId', '==', userId]);

    return res.json({ success: true, templates });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function addTemplate(req: express.Request, res: express.Response) {
  const userId: string = res.locals.userId;
  console.log('add t userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  if (req.body.name === undefined) {
    return res.json({ success: false, error: 'Name missing' });
  }
  if (req.body.body === undefined) {
    return res.json({ success: false, error: 'Body missing' });
  }
  if (req.body.contentType === undefined) {
    return res.json({ success: false, error: 'Content type missing' });
  }
  if (
    req.body.accountType === undefined ||
    !SocialAccountTypes.includes(req.body.accountType)
  ) {
    return res.json({
      success: false,
      error: 'Account type incorrect or missing',
    });
  }

  const item = req.body;

  try {
    await template.create({ ...item, userId }, item.id);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function updateTemplate(
  req: express.Request,
  res: express.Response
) {
  if (req.params.id === undefined) {
    return res.json({ success: false, error: 'Item id missing' });
  }
  if (req.body.name === undefined) {
    return res.json({ success: false, error: 'Name missing' });
  }
  if (req.body.body === undefined) {
    return res.json({ success: false, error: 'Body missing' });
  }
  if (
    req.body.accountType === undefined ||
    !SocialAccountTypes.includes(req.body.accountType)
  ) {
    return res.json({
      success: false,
      error: 'Account type incorrect or missing',
    });
  }

  const item = req.body as Template;
  try {
    await template.patch(req.body.id, item);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function removeTemplate(
  req: express.Request,
  res: express.Response
) {
  if (req.params.id === undefined) {
    return res.json({ success: false, error: 'Item id missing' });
  }

  try {
    await template.remove(req.params.id);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}
