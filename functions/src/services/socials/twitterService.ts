import * as Twit from "twit";
import * as request from "request-promise";

import FirestoreService from '../database/firestore';

import {
  ITwitterAccountDetails,
  ITwitterMediaPostDetails,
  ITwitterService,
} from "../../models/socials/twitter";
import User from "../../models/User";

export default class TwitterService implements ITwitterService {
  private db: any;

  constructor() {
    this.db = new FirestoreService("users");
  }

  private initializeTwitterClient(config: {
    accessToken: string;
    secret: string;
  }): Twit {
    return new Twit({
      consumer_key: process.env.TWITTER_CONSUMER_KEY,
      consumer_secret: process.env.TWITTER_CONSUMER_SECRET,
      access_token: config.accessToken,
      access_token_secret: config.secret,
    });
  }

  public async addAccount(
    userId: string,
    details: {
      accessToken: string;
      avatar: string;
      id: string;
      secret: string;
      username: string;
    }
  ): Promise<void> {
    try {
      const user = await this.db.get(userId);
      let twiterAccounts = [];
      if (
        undefined !== user.accounts &&
        undefined !== user.accounts.twitter &&
        Array.isArray(user.accounts.twitter)
      ) {
        twiterAccounts = user.accounts.twitter.filter(
          (acc: ITwitterAccountDetails) => acc.id !== details.id
        );
      }

      twiterAccounts.push(details);

      const updates = {
        accounts: { twitter: twiterAccounts },
      };

      await this.db.patch(userId, updates);
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not add Twitter account");
    }
  }

  public async postTweet(
    user: User,
    twitterId: string,
    status: string
  ): Promise<void> {
    try {
      const {
        accounts: { twitter = [] },
      } = user;

      if (!twitter.length) {
        const error = new Error("Could not find twitter accounts");
        throw error;
      }

      const selectedAccount: ITwitterAccountDetails = twitter.find(
        (acc: ITwitterAccountDetails): boolean => acc.id === twitterId
      );
      if (!selectedAccount) {
        const error = new Error(
          "Could not find an account matching that twitter ID"
        );
        throw error;
      }

      const { accessToken, secret } = selectedAccount;
      const twitterClient = this.initializeTwitterClient({
        accessToken,
        secret,
      });

      await twitterClient.post("statuses/update", { status });
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not post tweet");
    }
  }

  public async postTweetWithMedia(
    user: User,
    twitterId: string,
    postDetails: ITwitterMediaPostDetails
  ): Promise<void> {
    try {
      const {
        accounts: { twitter = [] },
      } = user;

      if (!twitter.length) {
        const error = new Error("Could not find twitter accounts");
        throw error;
      }

      const selectedAccount = twitter.find(
        (acc: ITwitterAccountDetails) => acc.id === twitterId
      );
      if (!selectedAccount) {
        const error = new Error(
          "Could not find an account matching that twitter ID"
        );
        throw error;
      }

      const { accessToken, secret } = selectedAccount;
      const twitterClient = this.initializeTwitterClient({
        accessToken,
        secret,
      });

      const { mediaUrl, status } = postDetails;

      const media = await request({
        encoding: null,
        // resolveWithFullResponse: true,
        url: mediaUrl,
      });

      const base64Media = Buffer.from(media).toString("base64");

      // post image first
      const postedMedia = await twitterClient.post("media/upload", {
        media_data: base64Media,
      });

      const tweetMeta = { media_id: postedMedia.data.media_id_string };
      await twitterClient.post("media/metadata/create", tweetMeta);

      // create full tweet
      await twitterClient.post("statuses/update", {
        status,
        media_ids: [postedMedia.data.media_id_string],
      });
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not post tweet");
    }
  }
}
