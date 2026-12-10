export interface IInstagramAccountDetails {
  accessToken: string;
  id: string;
}

export interface IInstagramService {
  postToFeed(
    userId: string,
    instagramId: string,
    imagePath: string,
    caption: string
  ): Promise<void>;
}
