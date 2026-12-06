import { Router } from 'express';
import * as generationController from '../controllers/generation.controller.js';
import * as auditController from '../controllers/audit.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import { createGenerationSchema, generationQuerySchema } from '../validators/generation.validator.js';
import { startBatchAuditSchema } from '../validators/audit.validator.js';
import { generationLimiter } from '../middleware/generationRateLimit.middleware.js';
import { criticLimiter } from '../middleware/criticRateLimit.middleware.js';

const router = Router();

router.post('/', requireAuth, verifyCsrf, generationLimiter, validateBody(createGenerationSchema), generationController.create);
router.get('/', requireAuth, validateQuery(generationQuerySchema), generationController.list);
router.get('/:id', requireAuth, generationController.getById);
router.get('/:id/questions', requireAuth, generationController.getQuestions);
router.post('/:id/retry', requireAuth, verifyCsrf, generationLimiter, generationController.retry);
router.post('/:batchId/audits', requireAuth, verifyCsrf, criticLimiter, validateBody(startBatchAuditSchema), auditController.startBatchAudit);

export default router;
