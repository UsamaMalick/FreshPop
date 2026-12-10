import * as path from 'path';
import * as cors from 'cors';
import * as express from 'express';
import cookieParser = require('cookie-parser');
import * as dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '.env') });

if (!process.env.NODE_ENV || process.env.NODE_ENV != 'LOCAL') {
  const functions = require('firebase-functions');
  const config = functions.config();
  // Porting envs from firebase config
  for (const key in config.freshpopaps) {
    process.env[key.toUpperCase()] = config.freshpopaps[key];
  }

  process.env.FRONTEND_HOST =
    // undefined !== config.freshpopaps
    //   ? config.freshpopaps.frontend_host
    //   : 'http://localhost:8080';
    undefined !== config.freshpopaps
      ? config.freshpopaps.frontend_host
      : 'https://dashboard.aps.freshpop.app';
  process.env.BACKEND_HOST =
    // undefined !== config.freshpopaps
    //   ? config.freshpopaps.backend_host
    //   : 'https://us-central1-freshpop-aps.cloudfunctions.net/acc_api';
    undefined !== config.freshpopaps
      ? config.freshpopaps.backend_host
      : 'https://us-central1-freshpop-aps.cloudfunctions.net/prod_api';
}
import auth from './middlewares/auth';
import { CustomRequest } from './models/types';

import embedRouter from './routes/embed';
import platformRouter from './routes/platforms';
import userRouter from './routes/users';
import scheduleRouter from './routes/schedule';
import templateRouter from './routes/template';
import webhookRouter from './routes/webhooks';
import analyticskRouter from './routes/analytics';
import twitterRouter from './routes/socials/twitter';
import facebookRouter from './routes/socials/facebook';
import instagramRouter from './routes/socials/instagram';
import linkedinRouter from './routes/socials/linkedin';
import pinterestRouter from './routes/socials/pinterest';
import connectedAccountsRouter from './routes/connectedAccounts';

class App {
  public express: express.Application;

  constructor() {
    this.express = express();
    this.express.use(
      express.json({
        verify: (req: CustomRequest, res, buf, encoding) => {
          req.rawBody = buf;
        },
      })
    );
    this.express.use(express.urlencoded({ extended: true }));
    this.express.use((_, res, next) => {
      res.setHeader('Cache-Control', 'private');
      next();
    });
    this.express.use(cookieParser());
    this.express.set('views', path.join(__dirname, 'views'));
    this.express.set('view engine', 'ejs');
    this.express.use(express.json());
    this.express.use(cors());
    this.mountRoutes();
  }

  private mountRoutes(): void {
    const securedRoutesCors = cors({
      origin: [
        'http://localhost:8080',
        'http://localhost:8080/',
        'https://freshpop-aps.web.app', // default firebase domain
        'https://acc-freshpop-aps.web.app', // default firebase domain
        'https://dev-freshpop-aps.web.app', // default firebase domain
        'https://dashboard.aps.freshpop.app', // app domain
        'https://acc.dashboard.aps.freshpop.app', // app domain
        'https://dev.dashboard.aps.freshpop.app', // app domain
      ],
    });
    // const publicRoutesCors = cors();
    const publicRoutesCors = cors({
      origin: '*',
    });
    // public endpoints
    this.express.use('/api/embed', publicRoutesCors, embedRouter);
    this.express.use('/api/webhooks', publicRoutesCors, webhookRouter);

    // secured endpoints
    this.express.use('/api/platform', securedRoutesCors, auth, platformRouter);
    this.express.use('/api/users', securedRoutesCors, auth, userRouter);

    this.express.use('/api/template', securedRoutesCors, auth, templateRouter);
    this.express.use('/api/schedule', securedRoutesCors, auth, scheduleRouter);

    this.express.use('/api/twitter', securedRoutesCors, auth, twitterRouter);
    this.express.use('/api/facebook', securedRoutesCors, auth, facebookRouter);
    this.express.use(
      '/api/instagram',
      securedRoutesCors,
      auth,
      instagramRouter
    );
    this.express.use('/api/linkedin', securedRoutesCors, auth, linkedinRouter);
    this.express.use(
      '/api/pinterest',
      securedRoutesCors,
      auth,
      pinterestRouter
    );
    this.express.use(
      '/api/analytics',
      securedRoutesCors,
      auth,
      analyticskRouter
    );
    this.express.use(
      '/api/connected-accounts',
      securedRoutesCors,
      auth,
      connectedAccountsRouter
    );

    // // !!! TESTING
    // const testAuth = (
    //   req: express.Request,
    //   res: express.Response,
    //   next: () => void
    // ) => {
    //   res.locals.userId = 'kgJZ8ibqbq8N2rf2gPBt';
    //   next();
    // };

    // this.express.use(
    //   '/api/platform',
    //   publicRoutesCors,
    //   testAuth,
    //   platformRouter
    // );
    // this.express.use('/api/users', publicRoutesCors, testAuth, userRouter);
    // this.express.use('/platform', publicRoutesCors, testAuth, platformRouter);
    // this.express.use('/users', publicRoutesCors, testAuth, userRouter);

    // this.express.use('/template', publicRoutesCors, testAuth, templateRouter);
    // this.express.use('/schedule', publicRoutesCors, testAuth, scheduleRouter);

    // this.express.use('/twitter', publicRoutesCors, testAuth, twitterRouter);
    // this.express.use('/facebook', publicRoutesCors, testAuth, facebookRouter);
    // this.express.use('/instagram', publicRoutesCors, testAuth, instagramRouter);
    // this.express.use('/linkedin', publicRoutesCors, testAuth, linkedinRouter);
    // this.express.use('/pinterest', publicRoutesCors, testAuth, pinterestRouter);
    // this.express.use(
    //   '/analytics',
    //   publicRoutesCors,
    //   testAuth,
    //   analyticskRouter
    // );
    // this.express.use(
    //   '/connected-accounts',
    //   publicRoutesCors,
    //   testAuth,
    //   connectedAccountsRouter
    // );

    this.express.use('*', (req: express.Request, res: express.Response) => {
      res.sendStatus(404);
    });
  }
}

export default new App().express;
