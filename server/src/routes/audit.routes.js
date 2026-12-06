import { Router } from 'express';
import * as auditController from '../controllers/audit.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateQuery } from '../middleware/validate.middleware.js';
import { auditWorkspaceQuerySchema } from '../validators/audit.validator.js';

const router = Router();

router.get('/', requireAuth, validateQuery(auditWorkspaceQuerySchema), auditController.listWorkspace);
router.get('/:auditId', requireAuth, auditController.getReport);

export default router;
