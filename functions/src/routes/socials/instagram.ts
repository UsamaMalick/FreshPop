import { Router } from "express";

import InstagramController from "../../controllers/socials/instagram";

const router: Router = Router();

router.post("/add-account", InstagramController.addAccount);
router.get("/get-instagram-account", InstagramController.getInstagramAccount);
router.post("/post-to-feed/:instagramId", InstagramController.postToFeed);

export default router;
