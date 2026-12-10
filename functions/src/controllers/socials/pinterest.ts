import { Request, Response } from "express";
import PinterestService from "../../services/socials/pinterestService";

export default class PinterestController {
  static async getAccount(req: Request, res: Response) {
    const { userId } = res.locals;
    const { code, redirectUri } = req.body;

    try {
      const pinterest = new PinterestService();
      const result = await pinterest.getAccount(code, redirectUri, userId);

      console.log("RES", result);

      res.status(200).json({
        message: "Pinterest Account Added Successfully",
        account: result,
      });
    } catch (error) {
      res.status(500).json({
        message: "An Error occurred while adding Pinterest Account",
      });
    }
  }

  static async connectBoards(req: Request, res: Response) {
    const { userId } = res.locals;
    const { boards } = req.body;

    try {
      const pinterest = new PinterestService();
      const result = await pinterest.connectBoards(userId, boards);
      res.status(200).json({
        message: "Pinterest Boards Added Successfully",
        account: result,
      });
    } catch (error) {
      res.status(500).json({
        message: "An Error occurred while adding Pinterest Boards",
      });
    }
  }

  static async getBoards(req: Request, res: Response) {
    const { userId } = res.locals;
    const { pinterestId } = req.params;

    try {
      const pinterest = new PinterestService();
      const boards = await pinterest.getBoards(userId.toString(), pinterestId);

      res.status(200).json({ message: "Successful", boards });
    } catch (error) {
      console.log("ERR", error.message);
      res.status(500).json({
        message: "An Error occurred while fetching boards",
      });
    }
  }

  static async createBoard(req: Request, res: Response) {
    const { userId } = res.locals;
    const { pinterestId } = req.params;
    const { boardName: name, description, privacy = 'PUBLIC' } = req.body;

    try {
      const pinterest = new PinterestService();
      const board = await pinterest.createBoard(userId, pinterestId, {
        name,
        description,
        privacy,
      });

      res.status(200).json({ message: "Created Successfully", board });
    } catch (error) {
      console.log("ERR", error.message);
      res.status(500).json({
        message: "An Error occurred while creating board",
      });
    }
  }

  static async createPin(req: Request, res: Response) {
    const { userId } = res.locals;
    const { pinterestId } = req.params;
    const { mediaUrl, boardId } = req.body;

    try {
      const pinterest = new PinterestService();
      const optional = [
        "link",
        "title",
        "description",
        "alt_text",
        "board_section_id",
      ];

      const pinDetails = {
        board_id: boardId,
        media_source: {
          source_type: "image_url",
          url: mediaUrl,
        },
      };

      for (const key of optional) {
        const value = req.body[key];
        if (value) {
          pinDetails[key] = value;
        }
      }

      const pin = await pinterest.createPin(userId, pinterestId, pinDetails);

      res.status(200).json({ message: "Created Successfully", pin });
    } catch (error) {
      console.log("ERR", error);
      res.status(500).json({
        message: "An Error occurred while creating pin",
      });
    }
  }
}
