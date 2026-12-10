import User from "../User";

export interface IFacebookMediaPostDetails {
  caption: string;
  mediaUrl: string;
}

export interface IFacebookAccountDetails {
  accessToken: string;
  id: string;
  avatar: string;
  username: string;
}

export interface IFacebookPageDetails {
  accessToken: string;
  id: string;
  username: string;
  avatar: string;
}

export interface IFacebookService {
  getLongLivedAccessToken(user: IFacebookAccountDetails): Promise<string>;

  getUserPages(uid: string, facebookId: string): Promise<IFacebookPageDetails>;

  postToPage(user: User, pageId: string, message: string): Promise<void>;

  postToPageWithMedia(
    user: User,
    pageId: string,
    postDetails: IFacebookMediaPostDetails
  ): Promise<void>;
}
