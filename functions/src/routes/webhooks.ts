import * as express from 'express';
const router = express.Router();
import {
  shopifyCustomerDataRequest,
  shopifyCustomerRedact,
  shopifyShopRedact,
} from '../controllers/webhooks';

// shopify GDPR Webhooks
router.post('/shopify/customers-data_request', shopifyCustomerDataRequest);
router.post('/shopify/customers-redact', shopifyCustomerRedact);
router.post('/shopify/shop-redact', shopifyShopRedact);

export default router;
