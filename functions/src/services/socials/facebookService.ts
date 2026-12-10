import * as request from "request-promise";

import FirestoreService from '../database/firestore';
import {
  IFacebookService,
  IFacebookAccountDetails,
  IFacebookPageDetails,
  IFacebookMediaPostDetails,
} from '../../models/socials/facebook';
import User from "../../models/User";

export default class FacebookService implements IFacebookService {
  private db: any;
  private baseFacebookAPI: string;
  private appID: string;
  private appSecret: string;

  constructor() {
    this.db = new FirestoreService("users");
    this.baseFacebookAPI = "https://graph.facebook.com";
    this.appID = process.env.FACEBOOK_APP_ID;
    this.appSecret = process.env.FACEBOOK_APP_SECRET;
  }

  async getLongLivedAccessToken(
    user: IFacebookAccountDetails
  ): Promise<string> {
    const url = `${this.baseFacebookAPI}/oauth/access_token?grant_type=fb_exchange_token&client_id=${this.appID}&client_secret=${this.appSecret}&fb_exchange_token=${user.accessToken}`;
    try {
      const result = await request(url);
      return JSON.parse(result).access_token;
    } catch (error) {
      console.log("[Fetch Token Error]", error);
      return null;
    }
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
      let facebookAccounts = [];
      if (
        undefined !== user.accounts &&
        undefined !== user.accounts.facebook &&
        Array.isArray(user.accounts.facebook)
      ) {
        facebookAccounts = user.accounts.facebook.filter(
          (acc: IFacebookAccountDetails) => acc.id !== details.id
        );
      }

      facebookAccounts.push(details);

      const updates = {
        accounts: { facebook: facebookAccounts },
      };

      await this.db.patch(userId, updates);
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not add facebook account");
    }
  }

  public async addPage(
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
      let facebookPages = [];
      if (
        undefined !== user.accounts &&
        undefined !== user.accounts.facebookPages &&
        Array.isArray(user.accounts.facebookPages)
      ) {
        facebookPages = user.accounts.facebookPages.filter(
          (acc: IFacebookPageDetails) => acc.id !== details.id
        );
      }

      facebookPages.push(details);

      const updates = {
        accounts: { facebookPages },
      };

      await this.db.patch(userId, updates);
    } catch (error) {
      console.log("err", error);
      throw new Error("Could not add Facebook Page");
    }
  }

  public async getUserPages(
    uid: string,
    facebookId: string
  ): Promise<IFacebookPageDetails> {
    try {
      const {
        accounts: { facebook = [] },
      } = await this.db.get(uid);

      const account = facebook.find(
        (account: IFacebookAccountDetails) => account.id === facebookId
      );

      const url = `${this.baseFacebookAPI}/${facebookId}/accounts?type=page&access_token=${account.accessToken}`;

      const result = await request(url);
      const pagesDetails = JSON.parse(result).data.map(
        ({ access_token: accessToken, category, name, id }) => ({
          accessToken,
          username: name,
          id,
        })
      );

      return pagesDetails;
    } catch (error) {
      console.log("[Pages Fetch Error]", error);
      return null;
    }
  }

  private async getPageAccessToken(
    pageID: string,
    user: IFacebookAccountDetails
  ): Promise<string> {
    const url = `${this.baseFacebookAPI}/${pageID}?fields=access_token&access_token=${user.accessToken}`;
    try {
      const result = await request(url);
      return JSON.parse(result).access_token;
    } catch (error) {
      console.log("[Page Token Error]", error);
      return null;
    }
  }

  public async postToPage(
    user: User,
    pageId: string,
    message: string
  ): Promise<void> {
    try {
      const {
        accounts: { facebookPages = [] },
      } = user;

      if (!facebookPages.length) {
        const error = new Error("Could not find facebook pages");
        throw error;
      }

      const selectedPage = facebookPages.find(
        (page: IFacebookAccountDetails) => page.id === pageId
      );
      if (!selectedPage) {
        const error = new Error("Could not find a page matching that page ID");
        throw error;
      }

      const postParams = {
        method: "POST",
        uri: `${this.baseFacebookAPI}/${pageId}/feed`,
        qs: {
          access_token: selectedPage.accessToken,
          message,
        },
      };

      await request(postParams);
    } catch (error) {
      console.log("\n[Post To Page Err]", error.message);
      throw new Error("Could not post to facebook pages");
    }
  }

  public async postToPageWithMedia(
    user: User,
    pageId: string,
    postDetails: IFacebookMediaPostDetails
  ): Promise<void> {
    try {
      const {
        accounts: { facebookPages = [] },
      } = user;

      if (!facebookPages.length) {
        const error = new Error("Could not find facebook pages");
        throw error;
      }

      const selectedPage = facebookPages.find(
        (acc: IFacebookAccountDetails) => acc.id === pageId
      );
      if (!selectedPage) {
        const error = new Error("Could not find a page matching that page ID");
        throw error;
      }

      const postParams = {
        method: "POST",
        uri: `${this.baseFacebookAPI}/${pageId}/photos`,
        qs: {
          access_token: selectedPage.accessToken,
          caption: postDetails.caption,
          url: postDetails.mediaUrl,
        },
      };

      await request(postParams);
    } catch (error) {
      console.log("err", error.message);
      throw new Error("Could not post to facebook");
    }
  }
}
