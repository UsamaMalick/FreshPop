import * as request from "request-promise";
import FirestoreService from '../database/firestore';

import PinterestAccount from "../../models/accounts/PinterestAccount";
import User from "../../models/User";

export default class PinterestService {
  private db: any;
  private baseApiUrl: string;

  constructor() {
    this.db = new FirestoreService("users");
    this.baseApiUrl = "https://api.pinterest.com/v5";
  }

  async getAccount(
    code: string,
    redirectUri: string,
    userId: string
  ): Promise<{
    username: string;
    accountType: string;
    avatar: string;
    boards: [];
  }> {
    const clientId = process.env.PINTEREST_CLIENT_ID;
    const clientSecret = process.env.PINTEREST_CLIENT_SECRET;

    try {
      const base64Str = Buffer.from(`${clientId}:${clientSecret}`).toString(
        'base64'
      );

      const params = {
        uri: `${this.baseApiUrl}/oauth/token`,
        method: "POST",
        headers: {
          Authorization: `Basic ${base64Str}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        form: {
          code,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
          client_id: clientId,
          client_secret: clientSecret,
        },
      };
      const token = await request(params);

      const accessToken = JSON.parse(token).access_token;

      const fetchProfileParams = {
        uri: `${this.baseApiUrl}/user_account`,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const profile = await request(fetchProfileParams);
      const profileData = JSON.parse(profile);

      const listBoardsParams = {
        uri: `${this.baseApiUrl}/boards`,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const boardsRequest = await request(listBoardsParams);
      const boards = JSON.parse(boardsRequest).items;

      const result = {
        username: profileData.username,
        avatar: profileData.profile_image,
        accountType: profileData.account_type,
        accessToken,
        boards,
      };

      return result;
    } catch (error) {
      console.log("[Add Pinterest Account Error]", error);
      return null;
    }
  }

  async connectBoards(userId: string, boards: []): Promise<any> {
    try {
      const updates = { accounts: { pinterest: boards } };

      const result = await this.db.patch(userId, updates);

      return result;
    } catch (error) {
      console.log("Board Creation Error", error);
      throw new Error("Error while connecting boards");
    }
  }

  async createBoard(
    uid: string,
    pinterestUsername: string,
    details: {
      name: string;
      description?: string;
      privacy?: string;
    }
  ): Promise<{
    id: string;
    name: string;
    description: string;
    owner: { username: string };
    privacy: string;
  }> {
    const {
      accounts: { pinterest = [] },
    } = await this.db.get(uid);

    const account = pinterest.find(
      (acc: PinterestAccount) => acc.username === pinterestUsername
    );

    if (!account) {
      throw new Error("Could not find Pinterest account");
    }

    try {
      const createBoardParams = {
        uri: `${this.baseApiUrl}/boards`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(details),
      };

      const result = await request(createBoardParams);
      return JSON.parse(result);
    } catch (error) {
      console.log("Board Creation Error", error);
      throw new Error("Board Creation Error");
    }
  }

  async getBoards(uid: string, pinterestUsername: string): Promise<[]> {
    const {
      accounts: { pinterest = [] },
    } = await this.db.get(uid);

    const account = pinterest.find(
      (acc: PinterestAccount) => acc.username === pinterestUsername
    );

    if (!account) {
      throw new Error("Could not find Pinterest account");
    }

    try {
      const listBoardsParams = {
        uri: `${this.baseApiUrl}/boards`,
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
        },
      };

      const result = await request(listBoardsParams);
      return JSON.parse(result).items;
    } catch (error) {
      console.log("Listing Boards Error", error);
      throw new Error("Listing Boards Error");
    }
  }

  async createPin(
    user: User,
    boardId: string,
    details: {
      link?: string;
      title?: string;
      description?: string;
      alt_text?: string;
      board_id: string;
      board_section_id?: string;
      media_source: { source_type: string; url: string };
    }
  ): Promise<{
    id: string;
    created_at: string;
    link: string;
    title: string;
    description: string;
    alt_text: string;
    board_id: string;
    board_section_id: string;
    board_owner: { username: string };
    media: { media_type: string };
  }> {
    const pinterestAccounts = user.accounts.pinterest || [];
    const account = pinterestAccounts.find(
      (acc: PinterestAccount) => acc.boardId === boardId
    );

    console.log("ACC", account);

    if (!account) {
      throw new Error("Could not find Pinterest account");
    }

    try {
      const createPinParams = {
        uri: `${this.baseApiUrl}/pins`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(details),
      };

      const result = await request(createPinParams);
      return JSON.parse(result);
    } catch (error) {
      console.log("Pin Creation Error", error.message);
      throw new Error("Pin Creation Error");
    }
  }
}
