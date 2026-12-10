import * as express from 'express';
const router = express.Router();
import { getAccounts, removeAccount } from '../controllers/connectedAccounts';

router.get('/', getAccounts);
router.delete('/:accountType/:id', removeAccount);

export default router;
