import * as request from "request-promise";

import FirestoreService from '../database/firestore';
import { IInstagramAccountDetails } from "../../models/socials/instagram";
import User from "../../models/User";

export default class InstagramService {
  private db: any;
  private baseFacebookGraphAPI: string;

  constructor() {
    this.db = new FirestoreService("users");
    this.baseFacebookGraphAPI = "https://graph.facebook.com";
  }

  public async addAccount(
    userId: string,
    details: {
      accessToken: string;
      avatar: string;
      id: string;
      username: string;
    }
  ): Promise<void> {
    try {
      const user = await this.db.get(userId);
      let instagramAccounts = [];
      if (
        undefined !== user.accounts &&
        undefined !== user.accounts.instagram &&
        Array.isArray(user.accounts.instagram)
      ) {
        instagramAccounts = user.accounts.instagram.filter(
          (acc: IInstagramAccountDetails) => acc.id !== details.id
        );
      }

      instagramAccounts.push(details);

      const updates = {
        accounts: { instagram: instagramAccounts },
      };

      await this.db.patch(userId, updates);
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not add Instagram account");
    }
  }

  public async getInstagramAccount(
    uid: string,
    facebookPageId: string
  ): Promise<{
    accessToken: string;
    id: string;
    username: string;
    avatar: string;
    accountType: string;
  }> {
    try {
      const {
        accounts: { facebookPages = [] },
      } = await this.db.get(uid);

      const account = facebookPages.find((acc) => acc.id === facebookPageId);

      if (!facebookPages.length) {
        const error = new Error("Could not find connected facebook pages");
        throw error;
      }

      console.log("FINDED", account);

      const url = `${this.baseFacebookGraphAPI}/${facebookPageId}?fields=instagram_business_account&access_token=${account.accessToken}`;

      const linkedInstagramAccount = await request(url);
      const instagramId = JSON.parse(linkedInstagramAccount)
        .instagram_business_account.id;

      const data = await request(
        `${this.baseFacebookGraphAPI}/${instagramId}?fields=username,profile_picture_url&access_token=${account.accessToken}`
      );

      const instagramProfile = JSON.parse(data);

      const result = {
        id: instagramId,
        username: instagramProfile.username,
        avatar: instagramProfile.profile_picture_url,
        accountType: instagramProfile.account_type,
        accessToken: account.accessToken,
      };

      return result;
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not get Instagram account");
    }
  }

  public async postToFeed(
    user: User,
    instagramId: string,
    mediaUrl: string,
    caption: string
  ): Promise<void> {
    try {
      const {
        accounts: { instagram = [] },
      } = user;

      if (!instagram.length) {
        const error = new Error("Could not find instagram accounts");
        throw error;
      }

      const selectedAccount = instagram.find(
        (acc: IInstagramAccountDetails) => acc.id === instagramId
      );
      if (!selectedAccount) {
        const error = new Error(
          "Could not find an account matching that instagram ID"
        );
        throw error;
      }

      const postParams = {
        method: "POST",
        uri: `${this.baseFacebookGraphAPI}/${instagramId}/media`,
        qs: {
          caption,
          image_url: mediaUrl,
          access_token: selectedAccount.accessToken,
        },
      };

      let media = await request(postParams);
      media = JSON.parse(media);

      const publishParams = {
        method: "POST",
        uri: `${this.baseFacebookGraphAPI}/${instagramId}/media_publish`,
        qs: {
          access_token: selectedAccount.accessToken,
          creation_id: media.id,
        },
      };

      await request(publishParams);
    } catch (error) {
      console.log("\n[Post To Instagram Err]", error.message);
      throw new Error("Could not post to instagram");
    }
  }
}
