import * as express from 'express';
const router = express.Router();
import { getOverview } from '../controllers/analytics';

router.get('/', getOverview);

export default router;
