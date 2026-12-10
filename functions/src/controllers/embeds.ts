import service from './../services/embeds/embed';
import * as express from 'express';

export async function get(req: express.Request, res: express.Response) {
  const userId: string = res.locals.userId;
  console.log('get embeds userId: ', userId);
  if (undefined === userId) {
    return res.json({ success: false, error: 'can not identify user' });
  }

  try {
    const embeds = await service.find(['userId', '==', userId]);
    embeds.forEach((embed) => delete embed.accessToken);

    return res.json({ success: true, embeds });
  } catch (error) {
    return res.json({ success: false, error });
  }
}
