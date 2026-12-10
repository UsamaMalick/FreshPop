export default interface shopifyDataRequest {
  shop: string;
  shopOwner: string;
  email: string;
  name: string;
  province: string;
  country: string;
  address1: string;
  zip: string;
  city: string;
  accounts: {
    platform: string;
    username: string;
  }[];
}
