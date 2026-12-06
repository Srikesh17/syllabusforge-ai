import { Router } from 'express';
import * as assessmentController from '../controllers/assessment.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  createAssessmentSchema,
  updateAssessmentSchema,
  updateAssessmentItemsSchema
} from '../validators/assessmentCollection.validator.js';

const router = Router();

router.post('/', requireAuth, verifyCsrf, validateBody(createAssessmentSchema), assessmentController.create);
router.get('/', requireAuth, assessmentController.list);
router.get('/:assessmentId', requireAuth, assessmentController.getById);
router.patch('/:assessmentId', requireAuth, verifyCsrf, validateBody(updateAssessmentSchema), assessmentController.update);
router.delete('/:assessmentId', requireAuth, verifyCsrf, assessmentController.remove);
router.put('/:assessmentId/items', requireAuth, verifyCsrf, validateBody(updateAssessmentItemsSchema), assessmentController.updateItems);
router.post('/:assessmentId/publish', requireAuth, verifyCsrf, assessmentController.publish);

export default router;
