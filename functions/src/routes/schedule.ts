import * as express from 'express';
const router = express.Router();
import {
  getSchedule,
  addScheduleItem,
  updateScheduleItem,
  removeItem,
} from '../controllers/schedule';

router.get('/', getSchedule);
router.post('/', addScheduleItem);
router.patch('/', updateScheduleItem);
router.delete('/:id', removeItem);

export default router;
