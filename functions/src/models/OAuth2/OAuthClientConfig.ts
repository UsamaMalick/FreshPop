export default interface OAuthClientConfig {
  client: {
    id: string;
    secret: string;
  };
  auth: {
    authorizeHost: string;
    authorizePath: string;
    tokenHost: string;
    tokenPath: string;
  };
}
