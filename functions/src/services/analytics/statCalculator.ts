import Post from "../../models/Post";
import * as moment from "moment";

interface statistic {
  total?: number;
  facebook?: number;
  instagram?: number;
  twitter?: number;
  linkedin?: number;
  pinterest?: number;
  date: string;
  ids: string[];
}

export function calculateStatistics(history: Post[]) {
  let postsToday: statistic = {
    total: 0,
    facebook: 0,
    instagram: 0,
    twitter: 0,
    linkedin: 0,
    pinterest: 0,
    date: new Date().toUTCString(),
    ids: [],
  };
  const postsLast7Days: statistic[] = [];
  const postsLast30Days: statistic[] = [];

  const productsLast30Days: number[] = [];
  const blogsLast30Days: number[] = [];

  for (let i = 0; i < 31; i++) {
    productsLast30Days.push(0);
    blogsLast30Days.push(0);
  }

  for (const post of history) {
    const createdAt = moment(post.createdAt);

    for (let i = 0; i < 31; i++) {
      const date = moment().subtract(i, 'day');
      let currentStat =
        i in postsLast30Days
          ? postsLast30Days[i]
          : {
              total: 0,
              facebook: 0,
              instagram: 0,
              twitter: 0,
              linkedin: 0,
              pinterest: 0,
              date: date.toDate().toISOString(),
              ids: [],
            };

      if (date.isSame(createdAt, 'day')) {
        currentStat = {
          total: currentStat.total + 1,
          facebook:
            'facebook' === post.accountType
              ? currentStat.facebook + 1
              : currentStat.facebook,
          instagram:
            'instagram' === post.accountType
              ? currentStat.instagram + 1
              : currentStat.instagram,
          twitter:
            'twitter' === post.accountType
              ? currentStat.twitter + 1
              : currentStat.twitter,
          linkedin:
            'linkedin' === post.accountType
              ? currentStat.linkedin + 1
              : currentStat.linkedin,
          pinterest:
            'pinterest' === post.accountType
              ? currentStat.pinterest + 1
              : currentStat.pinterest,
          date: new Date().toISOString(),
          ids: [...currentStat.ids, post.id],
        };

        // by content type
        switch (post.contentType) {
          case 'product':
            productsLast30Days[i] = productsLast30Days[i] + 1;
            break;
          case 'blog':
            blogsLast30Days[i] = blogsLast30Days[i] + 1;
            break;
        }
      }

      postsLast30Days[i] = currentStat;
      if (i < 7) {
        postsLast7Days[i] = currentStat;
      }
      if (i < 1) {
        postsToday = currentStat;
      }
    }
  }

  const data = {
    today: postsToday,
    pastWeek: postsLast7Days,
    pastMonth: postsLast30Days,
    platform: {
      total: postsLast30Days.map((stat) => stat.total),
      facebook: postsLast30Days.map((stat) => stat.facebook),
      instagram: postsLast30Days.map((stat) => stat.instagram),
      twitter: postsLast30Days.map((stat) => stat.twitter),
      linkedin: postsLast30Days.map((stat) => stat.linkedin),
      pinterest: postsLast30Days.map((stat) => stat.pinterest),
    },
    contentType: {
      product: productsLast30Days,
      blog: blogsLast30Days,
    },
  };

  return data;

  /*
        data to retrive

        // Totals
        1. Total posts today
        2. Total posts last 7 days
        3. Total posts  last 30 days

        // By account
        1. Total posts for Facebook
        2. Past 30 days, total per day
        3. Total posts for Pinterest
        4. Past 30 days, total per day
        5. Total posts for Instagram
        6. Past 30 days, total per day
        7. Total posts for Twitter
        8. Past 30 days, total per day
        9. Total posts for LinkedIn
        10. Past 30 days, total per day

    */
}
