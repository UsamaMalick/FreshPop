import * as moment from "moment";
import ShopifyBlogPost from "../models/shopify/ShopifyBlogPost";
import ShopifyProduct from "../models/shopify/ShopifyProduct";
import job from '../services/database/job';
import post from '../services/database/post';
import logs from '../services/database/logs';
import schedule from '../services/database/schedule';
import template from '../services/database/template';
import user from '../services/database/user';
import renderTemplate from "../services/renderTemplate";
import FacebookService from "../services/socials/facebookService";
import InstagramService from "../services/socials/instagramService";
import PinterestService from "../services/socials/pinterestService";
import LinkedinService from "../services/socials/linkedinService";
import TwitterService from "../services/socials/twitterService";
// import getBlogAndProducts from "../util/getBlogAndProducts";
import getPostAccount from "../util/getPostAccount";
import Job from "../models/contentPoster/Job";
import addJobError from "../util/addJobError";

const contentPoster = async () => {
  console.log('Start process: ', new Date().toUTCString());
  let currentJob: Job = {
    startDate: new Date().toUTCString(),
    runCount: 0,
    successCount: 0,
    failureCount: 0,
    errors: [],
  };

  // 1. Get all schedule items for today + time
  const day = (moment().day() === 0 ? 7 : moment().day()).toString();
  const time = moment().format('HH:mm');

  const items = await schedule.find([
    ["timeUTC", "==", "12:15"],
    // ["day", "==", 1],
    // ["timeUTC", "==", time],
    // ["day", "==", day],
  ]);

  console.log('items: ', items);
  console.log('items.length: ', items.length);
  // const items2 = await schedule.find();
  // console.log('items2: ', items2);

  // If no items, return
  if (items.length === 0) {
    console.log('no items for time slot');
    return;
  }

  const uniqueUserIds: string[] = items.reduce((unique: string[], item) => {
    if (!unique.some((userId: string) => userId === item.userId)) {
      unique.push(item.userId);
    }
    return unique;
  }, []);

  const uniqueUsers = await Promise.all(
    uniqueUserIds.map((userId) => user.get(userId))
  );

  for (const item of items) {
    try {
      currentJob.runCount++;
      // 2. Get user
      const postUser = uniqueUsers.find(
        (user) => user.uid === item.userId || user.id === item.userId
      );
      // console.log('account: ', account);
      postUser.products = [
        {
          type: 'product',
          id: "product.id",
          name: "product.name",
          body: "<div>Hi</div>",
          variants: [],
          // link: // ToDo: find url
          mainImage:
            "https://image.shutterstock.com/image-photo/happy-monday-coffee-cup-on-260nw-483469675.jpg",
          images: [
            {
              id: "image.id",
              link: "https://image.shutterstock.com/image-photo/happy-monday-coffee-cup-on-260nw-483469675.jpg",
            },
          ],
        },
      ];

      if (undefined === postUser) {
        console.error('No account found for user: ', item.userId);
        currentJob = addJobError(currentJob, {
          type: 'account',
          error: 'Can not find user account',
          item,
        });
        continue;
      }

      const postAccount = getPostAccount(item.accountId, postUser.accounts);
      // console.log('postAccount: ', postAccount);
      if (undefined === postAccount) {
        console.error('No post account found for user: ', item.userId);
        currentJob = addJobError(currentJob, {
          type: 'postAccount',
          error: 'No post account for user',
          item,
          data: { account: postUser },
        });
        continue;
      }

      // 3. Get get article or blog
      let itemToPost;
      let media = '';
      // const storeData = getBlogAndProducts(account); // only relevant for shopify?

      // Determine if a article or product will be posted
      if (Math.random() < 0.5 && postUser.blogs?.length > 0) {
        // Post blog
        itemToPost =
          postUser.blogs[Math.floor(Math.random() * postUser.blogs.length)];
      } else {
        // Post product
        itemToPost =
          postUser.products[
            Math.floor(Math.random() * postUser.products.length)
          ];
        media = (itemToPost as ShopifyProduct).mainImage;
      }

      // console.log('itemToPost: ', itemToPost);
      if (!itemToPost) {
        currentJob = addJobError(currentJob, {
          type: 'itemToPost',
          error: 'No item to post',
          item,
          data: { itemToPost, postAccount },
        });
        console.error('No post templates found for user: ', item.userId);
        continue;
      }

      // 4. Get random template
      let templates = await template.find(['userId', '==', item.userId]);
      if (templates.length === 0) {
        currentJob = addJobError(currentJob, {
          type: 'noTemplate',
          error: 'No post templates found for user',
          item,
          data: { itemToPost, postAccount },
        });
        console.error('No post templates found for user: ', item.userId);
        continue;
      }

      console.log(
        `\nT-AT: ${postAccount.accountType} \nT-CT: ${itemToPost.type}`
        // templates
      );

      // Get templates for content type and account type => ex. product + facebook
      templates = templates.filter(
        (template) =>
          template.accountType === postAccount.accountType &&
          template.contentType === itemToPost.type
      );
      const postTemplate =
        templates[Math.floor(Math.random() * templates.length)];

      if (undefined === postTemplate) {
        currentJob = addJobError(currentJob, {
          type: 'postTemplate',
          error: 'No post template found for user',
          item,
          data: { itemToPost, postAccount, postTemplate },
        });
        console.error(
          'No post template found for user: ',
          item.userId,
          postAccount.accountType
        );
        continue;
      }

      const message = renderTemplate(postTemplate.body, {
        name: itemToPost.name,
        body: itemToPost.body,
        link: itemToPost.link,
      });
      // console.log('message: ', message);

      // 5. Post to social network
      switch (postTemplate.accountType) {
        case 'twitter':
          const twitterService = new TwitterService();
          if (itemToPost.type === 'product') {
            try {
              await twitterService.postTweetWithMedia(
                postUser,
                postAccount.id,
                {
                  status: message,
                  mediaUrl: media,
                }
              );
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'twitterProductPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });
              continue;
            }
          } else if (itemToPost.type === 'blog') {
            try {
              await twitterService.postTweet(postUser, postAccount.id, message);
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'twitterBlogPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });
              continue;
            }
          }
          break;
        case 'facebook':
          // NOTE: should be pageid
          const facebookService = new FacebookService();
          if (itemToPost.type === 'product') {
            try {
              await facebookService.postToPageWithMedia(
                postUser,
                postAccount.id,
                {
                  caption: message,
                  mediaUrl: media,
                }
              );
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'facebookProductPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });
              continue;
            }
          } else if (itemToPost.type === 'blog') {
            try {
              await facebookService.postToPage(
                postUser,
                postAccount.id,
                message
              );
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'facebookBlogPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });
              continue;
            }
          }
          break;
        case 'instagram':
          const instagramService = new InstagramService();
          if (media) {
            try {
              await instagramService.postToFeed(
                postUser,
                postAccount.id,
                media,
                message
              );
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'instagramPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });

              continue;
            }
          } else {
            currentJob = addJobError(currentJob, {
              type: 'instagramNoMedia',
              error: 'no way to post to instagram',
              item,
              data: {
                itemToPost,
                postAccount,
                postItem: {
                  message,
                  media,
                },
              },
            });

            continue;
          }
          break;
        case 'linkedin':
          if (itemToPost.type === 'product') {
            try {
              const linkedinService = new LinkedinService();
              await linkedinService.postToFeedWithMedia(
                postUser,
                postAccount.id,
                { mediaUrl: media, text: message }
              ); // ToDo no errors but not showing
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'linkedinPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    mediaUrl: media,
                  },
                },
              });

              continue;
            }
          } else if (itemToPost.type === 'blog') {
            try {
              const linkedinService = new LinkedinService();
              await linkedinService.postToFeed(
                postUser,
                postAccount.id,
                message
              );
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'linkedinBlogPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });

              continue;
            }
          }
          break;
        case 'pinterest':
          if (media) {
            try {
              const pinterestService = new PinterestService();
              await pinterestService.createPin(postUser, postAccount.id, {
                board_id: postAccount.id,
                media_source: {
                  source_type: 'image_url',
                  url: media,
                },
              });
            } catch (error) {
              currentJob = addJobError(currentJob, {
                type: 'pinterestPost',
                error: error?.message,
                item,
                data: {
                  itemToPost,
                  postAccount,
                  postItem: {
                    message,
                    media,
                  },
                },
              });
              continue;
            }
          }

          break;
      }

      // 6. Save posted post to db
      await post.create({
        accountId: postAccount.id,
        accountType: postAccount.accountType,
        contentType: itemToPost.type,
        contentId: itemToPost.id,
        body: message,
        media,
      });
      currentJob.successCount++;
      console.log('End process: ', new Date().toUTCString());
    } catch (error) {
      console.log('tryCatch error: ', error);
      currentJob.failureCount++;
      currentJob.errors.push({
        item,
        error: error?.message,
        errorJSON: JSON.stringify(error, null, 2),
        type: 'tryCatch',
      });
    }
  }
  currentJob.endtDate = new Date().toUTCString();

  // Only save run if items > 0
  if (currentJob.runCount > 0) {
    await job.patch(new Date().toUTCString(), currentJob);
  }
};

export default contentPoster;
