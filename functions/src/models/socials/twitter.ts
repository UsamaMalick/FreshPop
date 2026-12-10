import User from "../User";

export interface ITwitterMediaPostDetails {
  status: string;
  mediaUrl: string;
}

export interface ITwitterAccountDetails {
  accessToken: string;
  id: string;
  secret: string;
  username: string;
}

export interface ITwitterService {
  postTweet(user: User, twitterId: string, postDetails: string): Promise<void>;
  postTweetWithMedia(
    user: User,
    twitterId: string,
    postDetails: ITwitterMediaPostDetails
  ): Promise<void>;
  addAccount(
    userId: string,
    details: {
      accessToken: string;
      avatar: string;
      id: string;
      secret: string;
      username: string;
    }
  ): Promise<void>;
}
