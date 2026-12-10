import * as express from 'express';
const router = express.Router();

import {
  shopifyRefresh,
  addUid,
  createBill,
} from '../controllers/platforms/shopify';

router.get('/shopify/check', shopifyRefresh);
router.post('/shopify/add', addUid);
router.get('/shopify/billing', createBill);

export default router;
