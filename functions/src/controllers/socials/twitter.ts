import { Request, Response } from "express";
import TwitterService from "../../services/socials/twitterService";

export default class TwitterController {
  public static async addAccount(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { accessToken, avatar, id, secret, username } = req.body;

    try {
      const twitterService = new TwitterService();
      await twitterService.addAccount(userId, {
        accessToken,
        avatar,
        id,
        secret,
        username,
      });
      res.status(200).json({ message: "Account Connected Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ message: "An Error occurred: " + error });
    }
  }

  public static async postTweet(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { twitterId } = req.params;
    const { status } = req.body;

    try {
      const twitterService = new TwitterService();
      await twitterService.postTweet(userId, twitterId, status);
      res.status(200).json({ message: "Tweet Posted Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ message: "An Error occurred" });
    }
  }

  public static async postTweetWithMedia(
    req: Request,
    res: Response
  ): Promise<void> {
    const { userId } = res.locals;
    const { twitterId } = req.params;
    const { mediaUrl, status = null } = req.body;

    try {
      const twitterService = new TwitterService();
      await twitterService.postTweetWithMedia(userId, twitterId, {
        mediaUrl,
        status,
      });
      res.status(200).json({ message: "Tweet Posted Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ message: "An Error occurred" });
    }
  }
}
