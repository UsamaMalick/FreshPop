import * as express from 'express';
import { calculateStatistics } from '../services/analytics/statCalculator';
import postService from '../services/database/post';

export async function getOverview(req: express.Request, res: express.Response) {
  const { userId } = res.locals;

  try {
    const posts = await postService.find(['userId', '==', userId]);
    if (undefined === posts.length || 0 === posts.length) {
      const defaultStats = {
        today: {
          total: 0,
          facebook: 0,
          instagram: 0,
          twitter: 0,
          linkedin: 0,
          pinterest: 0,
          date: new Date().toISOString(),
          ids: [],
        },
        pastWeek: [],
        pastMonth: [],
        platform: {
          total: [],
          facebook: [],
          instagram: [],
          twitter: [],
          linkedin: [],
          pinterest: [],
        },
        contentType: {
          product: [],
          blog: [],
        },
      };

      return res.json({
        success: true,
        stats: defaultStats,
        message: 'no posts for user',
      });
    }

    const stats = calculateStatistics(posts);
    // console.log('stats: ', stats);
    return res.json({ success: true, stats });
  } catch (err) {
    console.log('err: ', err);
    return res.sendStatus(500);
  }

  // const data: Partial<User> = { userId };

  // if (name) {
  //     data.name = name;
  // } else {
  //     res.sendStatus(400);
  // }

  // if (plan) {
  //     data.plan = plan;
  // }

  // service
  //     .create(userId, data)
  //     .then((result: Partial<User>) => {
  //         res.json(result);
  //     })
  //     .catch((err: Error) => {
  //         console.log('err: ', err);
  //         res.sendStatus(500);
  //     });
}
