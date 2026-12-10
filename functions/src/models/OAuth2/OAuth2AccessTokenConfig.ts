export default interface OAuth2AccessTokenConfig {
  client_id: string;
  client_secret: string;
  code: string;
  redirect_uri: string;
  scope: string;
  grant_type: string;
  refresh_token: string;
}
