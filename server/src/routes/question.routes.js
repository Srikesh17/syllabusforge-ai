import { Router } from 'express';
import * as questionController from '../controllers/question.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateQuery } from '../middleware/validate.middleware.js';
import { questionQuerySchema } from '../validators/generation.validator.js';

const router = Router();

router.get('/', requireAuth, validateQuery(questionQuerySchema), questionController.list);
router.get('/:id', requireAuth, questionController.getById);

export default router;
