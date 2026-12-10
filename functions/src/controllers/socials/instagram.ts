import { Request, Response } from "express";
import InstagramService from "../../services/socials/instagramService";

export default class InstagramController {
  public static async addAccount(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { accessToken, avatar, id, username } = req.body;

    try {
      const instagram = new InstagramService();
      await instagram.addAccount(userId, {
        accessToken,
        avatar,
        id,
        username,
      });
      res.status(200).json({ message: "Account Connected Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ message: "An Error occurred" });
    }
  }

  public static async getInstagramAccount(req: Request, res: Response) {
    const { userId } = res.locals;

    try {
      const { facebookPageId } = req.query;
      const instagram = new InstagramService();
      const account = await instagram.getInstagramAccount(
        userId,
        facebookPageId.toString()
      );
      res.status(200).json({ message: "Successful", account });
    } catch (error) {
      res.status(500).json({ message: "Error" });
    }
  }

  public static async postToFeed(req: Request, res: Response) {
    const { userId } = res.locals;

    try {
      const { instagramId } = req.params;
      const { caption, mediaUrl } = req.body;

      const instagram = new InstagramService();
      await instagram.postToFeed(userId, instagramId, mediaUrl, caption);

      res.status(200).json({ message: "Posted To Instagram Successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error" });
    }
  }
}
