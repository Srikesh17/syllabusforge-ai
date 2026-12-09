import { Router } from 'express';
import * as automationController from '../controllers/automation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';

const router = Router();

router.get('/', requireAuth, automationController.listRuns);
router.get('/:runId', requireAuth, automationController.getRun);
router.post('/:runId/cancel', requireAuth, verifyCsrf, automationController.cancelRun);

export default router;
