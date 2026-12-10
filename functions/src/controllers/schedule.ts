import * as express from 'express';
import { FilterArray } from '../models/types';

import schedule from '../services/database/schedule';
import ScheduleItem from '../models/ScheduleItem';

export async function getSchedule(req: express.Request, res: express.Response) {
  const userId: string = res.locals.userId;
  console.log('get s userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  try {
    const items = await schedule.find(['userId', '==', userId]);

    return res.json({ success: true, items });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function addScheduleItem(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  console.log('add  userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  if (req.body.day === undefined) {
    return res.json({ success: false, error: 'Day missing' });
  }
  if (req.body.time === undefined) {
    return res.json({ success: false, error: 'Time missing' });
  }
  if (req.body.accountId === undefined) {
    return res.json({ success: false, error: 'Account id missing' });
  }
  if (req.body.accountName === undefined) {
    return res.json({ success: false, error: 'Account name missing' });
  }

  const item = req.body;

  try {
    await schedule.create({ ...item, userId }, item.id);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function updateScheduleItem(
  req: express.Request,
  res: express.Response
) {
  const userId: string = res.locals.userId;
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }
  if (req.body.id === undefined) {
    return res.json({ success: false, error: 'Item id missing' });
  }
  if (req.body.day === undefined) {
    return res.json({ success: false, error: 'Day missing' });
  }
  if (req.body.time === undefined) {
    return res.json({ success: false, error: 'Time missing' });
  }
  if (req.body.accountId === undefined) {
    return res.json({ success: false, error: 'Account id missing' });
  }
  if (req.body.accountName === undefined) {
    return res.json({ success: false, error: 'Account name missing' });
  }

  const item = req.body as ScheduleItem;
  try {
    await schedule.patch(req.body.id, item);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}

export async function removeItem(req: express.Request, res: express.Response) {
  if (req.params.id === undefined) {
    return res.json({ success: false, error: 'Item id missing' });
  }

  try {
    await schedule.remove(req.params.id);

    return res.json({ success: true });
  } catch (error) {
    return res.json({ success: false, error });
  }
}
