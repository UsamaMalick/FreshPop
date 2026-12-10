import * as request from "request-promise";
import axios from 'axios';
import FirestoreService from '../database/firestore';

import LinkedinAccount from "../../models/accounts/LinkedinAccount";
import User from "../../models/User";

export default class LinkedinService {
  private db: any;

  constructor() {
    this.db = new FirestoreService("users");
  }

  async addAccount(
    code: string,
    redirectUri: string,
    userId: string
  ): Promise<{
    username: string;
    id: string;
  }> {
    const uri = "https://www.linkedin.com/oauth/v2/accessToken";
    try {
      const params = {
        uri,
        method: "POST",
        qs: {
          code,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
          client_id: process.env.LINKEDIN_CLIENT_ID,
          client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        },
      };
      const token = await request(params);

      const accessToken = JSON.parse(token).access_token;

      const fetchProfileParams = {
        uri: "https://api.linkedin.com/v2/me?projection=(id,localizedFirstName,localizedLastName,profilePicture(displayImage~digitalmediaAsset:playableStreams))",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const profile = await request(fetchProfileParams);
      const profileData = JSON.parse(profile);

      const images = profileData.profilePicture["displayImage~"].elements;
      const avatar = images[images.length - 1].identifiers[0].identifier;

      const result = {
        username: `${profileData.localizedFirstName} ${profileData.localizedLastName}`,
        avatar,
        id: profileData.id,
      };
      const user = await this.db.get(userId);
      let linkedinAccounts = [];
      if (
        undefined !== user.accounts &&
        undefined !== user.accounts.linkedin &&
        Array.isArray(user.accounts.linkedin)
      ) {
        linkedinAccounts = user.accounts.linkedin.filter(
          (acc: LinkedinAccount) => acc.id !== result.id
        );
      }

      linkedinAccounts.push({ ...result, accessToken });

      const updates = { accounts: { linkedin: linkedinAccounts } };

      await this.db.patch(userId, updates);

      return result;
    } catch (error) {
      console.log("[Add Linkedin Account Error]", error);
      return null;
    }
  }

  async postToFeed(
    user: User,
    linkedinId: string,
    text: string
  ): Promise<void> {
    try {
      const {
        accounts: { linkedin = [] },
      } = user;

      const linkedinAccount = linkedin.find(
        (acc: LinkedinAccount) => acc.id === linkedinId
      );

      if (!linkedinAccount) {
        throw new Error("Could not find linkedin account");
      }

      // ToDo: refactor to axios
      const params = {
        uri: "https://api.linkedin.com/v2/ugcPosts",
        method: "POST",
        headers: {
          "X-Restli-Protocol-Version": "2.0.0",
          Authorization: `Bearer ${linkedinAccount.accessToken}`,
        },
        body: JSON.stringify({
          author: `urn:li:person:${linkedinId}`,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text },
              shareMediaCategory: "NONE",
            },
          },
          visibility: {
            "com.linkedin.ugc.MemberNetworkVisibility": "CONNECTIONS",
          },
        }),
      };

      await request(params);
    } catch (error) {
      console.log("Linkedin Post Error", error);
      throw new Error("Linkedin Post Error + " + error?.message);
    }
  }

  async postToFeedWithMedia(
    user: User,
    linkedinId: string,
    { mediaUrl, text }
  ) {
    try {
      const {
        accounts: { linkedin = [] },
      } = user;

      const linkedinAccount = linkedin.find(
        (acc: LinkedinAccount) => acc.id === linkedinId
      );

      if (!linkedinAccount) {
        throw new Error("Could not find linkedin account");
      }

      const registrationResult = await axios({
        method: 'post',
        url: 'https://api.linkedin.com/v2/assets?action=registerUpload',
        headers: {
          "X-Restli-Protocol-Version": "2.0.0",
          Authorization: `Bearer ${linkedinAccount.accessToken}`,
        },
        data: {
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
            owner: `urn:li:person:${linkedinId}`,
            serviceRelationships: [
              {
                relationshipType: "OWNER",
                identifier: "urn:li:userGeneratedContent",
              },
            ],
            supportedUploadMechanism: ['SYNCHRONOUS_UPLOAD'],
          },
        },
      });
      console.log('registrationResult.data: ', registrationResult.data);

      const {
        value: {
          uploadMechanism: {
            "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest": {
              uploadUrl,
            },
          },
          asset,
        },
      } = registrationResult.data;

      const mediaCall = await axios({
        method: 'get',
        url: mediaUrl,
        responseType: 'arraybuffer',
      });

      // upload image
      const uploadCall = await axios({
        method: 'put',
        url: uploadUrl,
        headers: {
          'X-Restli-Protocol-Version': '2.0.0',
          'Content-Type': mediaCall.headers['content-type'],
          Authorization: `Bearer ${linkedinAccount.accessToken}`,
        },
        data: Buffer.from(mediaCall.data, 'base64'),
      });
      console.log('uploadCall.data: ', uploadCall);

      // post to linkedin
      const shareCall = await axios({
        method: 'post',
        url: 'https://api.linkedin.com/v2/ugcPosts',
        headers: {
          "X-Restli-Protocol-Version": "2.0.0",
          Authorization: `Bearer ${linkedinAccount.accessToken}`,
        },
        data: {
          author: `urn:li:person:${linkedinId}`,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text },
              shareMediaCategory: "IMAGE",
              media: [
                {
                  status: "READY",
                  description: { text: "" },
                  media: asset,
                  title: { text: "" },
                },
              ],
            },
          },
          visibility: {
            "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC", // or CONNECTIONS, LOGGED_IN: https://docs.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/ugc-post-api/#schema
          },
        },
      });
      console.log('shareCall.data: ', shareCall.data);
    } catch (error) {
      console.log("Linkedin Media Post Error", error);
      throw new Error("Linkedin Media Post Error + " + error?.message);
    }
  }
}
