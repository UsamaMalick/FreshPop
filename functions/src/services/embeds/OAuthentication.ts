import { AuthorizationCode, Client } from 'simple-oauth2';
import axios from 'axios';
import OAuth2AccessTokenConfig from '../../models/OAuth2/OAuth2AccessTokenConfig';
import OAuthAuthorizeUrlConfig from '../../models/OAuth2/OAuthAuthorizeUrlConfig';
import OAuthClientConfig from '../../models/OAuth2/OAuthClientConfig';

/**
 * setup new OAuth2 client
 */
export const setupClient = (config: Partial<OAuthClientConfig>) =>
  new AuthorizationCode(config);

/**
 * get redirect authorization url to redirect to
 */
export const getAuthorizationUri = (
  client: Client,
  config: Partial<OAuthAuthorizeUrlConfig>
) => client.authorizeURL(config);

/**
 * get access token for given client and code
 */
export const getAccessToken = async (
  client: Client,
  config: Partial<OAuth2AccessTokenConfig>
) => {
  try {
    return client.getToken(config);
  } catch (error) {
    console.log('error: ', error);
    console.log('Access Token Error', error.message);
  }
};

/**
 * get access token for given client and by refresh token
 */
export const refreshAccessToken = async (
  url: string,
  config: Partial<OAuth2AccessTokenConfig>
) => {
  try {
    const response = await axios.post(url, config);
    return response.data;
  } catch (error) {
    console.log('error: ', error);
    console.log('Access Token Error', error.message);
    return new Error('Token is not refreshed.');
  }
};
