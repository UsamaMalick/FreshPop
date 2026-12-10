import * as express from 'express';
const router = express.Router();
import {
  me,
  create,
  getOrCreate,
  patch,
  remove,
  savePlan,
} from '../controllers/users';

router.post('/', create);
router.get('/', getOrCreate);
router.patch('/', patch);
router.delete('/', remove);
router.get('/me', me);

router.post('/save-plan', savePlan);

export default router;
