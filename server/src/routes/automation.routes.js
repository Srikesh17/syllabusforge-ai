import { Router } from 'express';
import * as automationController from '../controllers/automation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  createAutomationSchema,
  updateAutomationSchema,
  triggerAutomationSchema
} from '../validators/automation.validator.js';

const router = Router();

router.post('/', requireAuth, verifyCsrf, validateBody(createAutomationSchema), automationController.create);
router.get('/', requireAuth, automationController.list);
router.get('/:automationId', requireAuth, automationController.getById);
router.patch('/:automationId', requireAuth, verifyCsrf, validateBody(updateAutomationSchema), automationController.update);
router.post('/:automationId/enable', requireAuth, verifyCsrf, automationController.enable);
router.post('/:automationId/pause', requireAuth, verifyCsrf, automationController.pause);
router.post('/:automationId/archive', requireAuth, verifyCsrf, automationController.archive);
router.post('/:automationId/run', requireAuth, verifyCsrf, validateBody(triggerAutomationSchema), automationController.trigger);

export default router;
