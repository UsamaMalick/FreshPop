import * as express from 'express';
const router = express.Router();
import {
  getTemplate,
  addTemplate,
  updateTemplate,
  removeTemplate,
} from '../controllers/template';

router.get('/', getTemplate);
router.post('/', addTemplate);
router.patch('/:id', updateTemplate);
router.delete('/:id', removeTemplate);

export default router;
