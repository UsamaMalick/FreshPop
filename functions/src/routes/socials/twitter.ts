import { Router } from "express";
import TwitterController from "../../controllers/socials/twitter";

const router: Router = Router();

router.post("/add-account", TwitterController.addAccount);
router.post("/post-tweet/:twitterId", TwitterController.postTweet);
router.post(
  "/post-tweet-with-media/:twitterId",
  TwitterController.postTweetWithMedia
);

export default router;
