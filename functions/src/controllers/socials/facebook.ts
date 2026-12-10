import { Request, Response } from "express";
import FacebookService from "../../services/socials/facebookService";

export default class FacebookController {
  public static async addAccount(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { accessToken, avatar, id, username } = req.body;

    try {
      const facebook = new FacebookService();
      await facebook.addAccount(userId, {
        accessToken,
        avatar,
        id,
        username,
      });
      res
        .status(200)
        .json({ success: true, message: "Account Connected Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ success: false, message: "An Error occurred" });
    }
  }

  public static async addPage(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { accessToken, avatar = '', id, username } = req.body;

    try {
      const facebook = new FacebookService();
      await facebook.addPage(userId, {
        accessToken,
        avatar,
        id,
        username,
      });
      res
        .status(200)
        .json({ success: true, message: "Account Connected Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ success: false, message: "An Error occurred" });
    }
  }

  public static async getPages(req: Request, res: Response): Promise<void> {
    const { facebookId } = req.params;
    const { userId } = res.locals;

    try {
      const facebook = new FacebookService();
      const pages = await facebook.getUserPages(userId, facebookId.toString());
      res.status(200).json({ success: true, message: "Successful", pages });
    } catch (error) {
      res.status(500).json({ success: false, message: "Error", pages: [] });
    }
  }

  public static async postToPage(req: Request, res: Response): Promise<void> {
    const { userId } = res.locals;
    const { pageId } = req.params;
    const { message } = req.body;

    try {
      const facebook = new FacebookService();
      await facebook.postToPage(userId, pageId, message);
      res
        .status(200)
        .json({ success: true, message: "Status Posted Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ success: false, message: "An Error occurred" });
    }
  }

  public static async postToPageWithMedia(
    req: Request,
    res: Response
  ): Promise<void> {
    const { userId } = res.locals;
    const { pageId } = req.params;
    const { mediaUrl, caption = null } = req.body;

    try {
      const facebook = new FacebookService();
      await facebook.postToPageWithMedia(userId, pageId, {
        mediaUrl,
        caption,
      });
      res
        .status(200)
        .json({ success: true, message: "Status Posted Successfully" });
    } catch (error) {
      const code = error.statusCode || 500;
      res.status(code).json({ success: false, message: "An Error occurred" });
    }
  }
}
