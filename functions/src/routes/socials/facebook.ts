import { Router } from "express";

import FacebookController from "../../controllers/socials/facebook";

const router: Router = Router();

router.post("/add-account", FacebookController.addAccount);
router.post("/add-page", FacebookController.addPage);
router.get("/get-pages/:facebookId", FacebookController.getPages);
router.post("/post-to-page/:pageId", FacebookController.postToPage);
router.post(
  "/post-to-page-with-media/:pageId",
  FacebookController.postToPageWithMedia
);

export default router;
