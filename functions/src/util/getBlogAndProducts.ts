import ShopifyBlogPost from '../models/shopify/ShopifyBlogPost';
import ShopifyProduct from '../models/shopify/ShopifyProduct';
import User from '../models/User';

export default function getBlogAndProducts(account: User): {
  blogs: ShopifyBlogPost[];
  products: ShopifyProduct[];
} {
  let blogs = [];
  let products = [];
  switch (account.type) {
    case 'shopify':
      blogs = Array.isArray(account.blogs)
        ? account.blogs.map((blog) => {
            return {
              type: blog.type,
              id: blog.id,
              name: blog.name,
              body: blog.body,
              link: blog.link,
            };
          })
        : [];
      products = Array.isArray(account.products)
        ? account.products.map((product) => {
            return {
              type: product.type,
              id: product.id,
              name: product.name,
              body: product.body,
              link: product.link,
              mainImage: product.mainImage,
              images: product.images.map((image) => {
                return {
                  id: image.id,
                  link: image.link,
                };
              }),
            };
          })
        : [];
      break;
  }

  return {
    blogs,
    products,
  };
}
