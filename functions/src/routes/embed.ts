import * as express from 'express';
import auth from '../middlewares/auth';
import { get } from '../controllers/embeds';
const router = express.Router();

router.get('/', auth, get);
import {
  shopifyApp,
  callbackShopify,
  uninstallShopify,
  savePlan,
} from '../controllers/platforms/shopify';

import {
  easystoreEntry,
  callbackEasyStore,
  uninstallEasyStore,
  shopExistsEasyStore,
} from '../controllers/platforms/easystore';

import {
  callbackSquareSpace,
  squarespaceEntry,
} from '../controllers/platforms/squarespace';

router.get('/shopify/app', shopifyApp);
router.get('/shopify/callback', callbackShopify);
router.post('/shopify/uninstall', uninstallShopify);
router.get('/shopify/confirmbill', savePlan);

router.post('/easystore/init', auth, easystoreEntry);
router.post('/easystore/exists', auth, shopExistsEasyStore);
router.get('/easystore/callback', callbackEasyStore);
router.post('/easystore/uninstall', uninstallEasyStore);

// router.post('/squarespace/init', auth, squarespaceEntry);
router.post('/squarespace/init', squarespaceEntry);
// router.get('/squarespace/callback', callbackSquareSpace); // use when oauth urls are updated to directly hit BE
router.post('/squarespace/callback', callbackSquareSpace);

export default router;
