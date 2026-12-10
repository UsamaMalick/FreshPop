import { Router } from "express";

import LinkedinController from "../../controllers/socials/linkedin";

const router: Router = Router();

router.post("/add-account", LinkedinController.addAccount);
router.post("/post-to-feed/:linkedinId", LinkedinController.postToFeed);
router.post(
  "/post-to-feed-with-media/:linkedinId",
  LinkedinController.postToFeedWithMedia
);

export default router;
