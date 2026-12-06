import { Router } from 'express';
import * as auditJobController from '../controllers/auditJob.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { criticLimiter } from '../middleware/criticRateLimit.middleware.js';

const router = Router();

router.get('/:jobId', requireAuth, auditJobController.getJob);
router.post('/:jobId/retry', requireAuth, verifyCsrf, criticLimiter, auditJobController.retryJob);

export default router;
