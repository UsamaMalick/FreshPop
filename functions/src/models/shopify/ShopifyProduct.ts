export default interface ShopifyProduct {
  type: 'product';
  id: string;
  name: string;
  body: string;
  link: string;
  mainImage: string;
  images: {
    id: string;
    link: string;
  }[];
}
