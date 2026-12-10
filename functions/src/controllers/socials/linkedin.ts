import { Request, Response } from "express";
import LinkedinService from "../../services/socials/linkedinService";

export default class LinkedinController {
  static async addAccount(req: Request, res: Response) {
    const { userId } = res.locals;
    const { code, redirectUri } = req.body;

    try {
      const linkedin = new LinkedinService();
      const result = await linkedin.addAccount(code, redirectUri, userId);
      res.status(200).json({
        message: "Linkedin Account Added Successfully",
        account: result,
      });
    } catch (error) {
      res.status(500).json({
        message: "An Error occurred while adding Linkedin Account",
      });
    }
  }

  static async postToFeed(req: Request, res: Response) {
    const { userId } = res.locals;
    const { linkedinId } = req.params;
    const { text } = req.body;

    try {
      const linkedin = new LinkedinService();
      await linkedin.postToFeed(userId, linkedinId, text);

      res.status(200).json({ message: "Posted Successfully" });
    } catch (error) {
      res.status(500).json({
        message: "An Error occurred while posting to Linkedin",
      });
    }
  }

  static async postToFeedWithMedia(req: Request, res: Response) {
    const { userId } = res.locals;
    const { linkedinId } = req.params;
    const { text, mediaUrl } = req.body;

    try {
      const linkedin = new LinkedinService();
      await linkedin.postToFeedWithMedia(userId, linkedinId, {
        mediaUrl,
        text,
      });

      res.status(200).json({ message: "Posted Successfully" });
    } catch (error) {
      res.status(500).json({
        message: "An Error occurred while posting media to Linkedin",
      });
    }
  }
}
