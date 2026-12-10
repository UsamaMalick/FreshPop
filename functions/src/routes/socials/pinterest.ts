import { Router } from "express";
import PinterestController from "../../controllers/socials/pinterest";

const router: Router = Router();

router.post("/get-account", PinterestController.getAccount);
router.post("/connect-boards", PinterestController.connectBoards);
router.get("/list-boards/:pinterestId", PinterestController.getBoards);
router.post("/create-board/:pinterestId", PinterestController.createBoard);
router.post("/create-pin/:pinterestId", PinterestController.createPin);

export default router;
