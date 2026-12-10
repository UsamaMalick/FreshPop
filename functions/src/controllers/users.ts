import service from './../services/database/user';
import * as express from 'express';
import User from '../models/User';

export function create(req: express.Request, res: express.Response) {
  const { userId } = res.locals;

  service
    .create(userId, req.body)
    .then((result) => {
      res.json({ ...result, success: true });
    })
    .catch((err: Error) => {
      console.log('err: ', err);
      res.sendStatus(500);
    });
}

export async function getOrCreate(req: express.Request, res: express.Response) {
  const { userId } = res.locals;
  try {
    const result: Partial<User> = await service.get(userId);
    res.json(result);
  } catch (error) {
    if (error.message === 'Not found') {
      try {
        const result: Partial<User> = await service.create(userId, {
          name: '',
        });
        res.json(result);
      } catch (err) {
        console.log('err: ', err);
        res.sendStatus(500);
      }
    } else {
      console.log('err: ', error);
      res.sendStatus(500);
    }
  }
}

export function patch(req: express.Request, res: express.Response) {
  const { userId } = res.locals;
  const { name, plan, subscription } = req.body;

  const data: Partial<User> = {};

  if (name) {
    data.name = name;
  }

  if (plan) {
    data.plan = plan;
  }

  if (subscription) {
    data.subscription = subscription;
  }

  service
    .patch(userId, data)
    .then((response: User) => {
      res.json(response);
    })
    .catch((err: Error) => {
      console.log('err: ', err);
      res.sendStatus(500);
    });
}

export function remove(req: express.Request, res: express.Response) {
  const { userId } = res.locals;

  service
    .remove(userId)
    .then((response: User) => {
      res.json(response);
    })
    .catch((err: Error) => {
      console.log('err: ', err);
      if (err.message === 'Not found') {
        res.sendStatus(404);
      } else {
        res.sendStatus(500);
      }
    });
}

export async function me(_, res: express.Response) {
  try {
    const { userId } = res.locals;
    const user = await service.get(userId);
    delete user.api;
    delete user.accounts;
    const plan = 699072; // get plan form user doc, what property to map?
    // ToDo: based on subscription

    res.send({
      success: true,
      user,
      plan,
      maxAccounts: getMaxAccountsForPlan(plan),
    });
  } catch (error) {
    console.log('error: ', error);
    res.sendStatus(500).json({ success: false });
  }
}

function getMaxAccountsForPlan(plan: number): number {
  switch (plan) {
    // Monthly
    case 747321:
      return 1; // Starter
    case 699072:
      return 5; // Premium
    case 745664:
      return 15; // Elite
    // Yearly
    case 747322:
      return 1; // Starter
    case 699075:
      return 5; // Premium
    case 745665:
      return 15; // Elite
  }
}

export async function savePlan(req: express.Request, res: express.Response) {
  try {
    const { userId } = res.locals;
    const subscription = req.body.subscription;
    if (undefined === subscription) {
      res.json({ success: true, message: 'subscription missing' });
    }

    const user = await service.get(userId);
    user.plan = subscription;
    await service.patch(userId, user);

    res.send({ success: true });
  } catch (error) {
    console.log('error: ', error);
    res.sendStatus(500);
  }
}
