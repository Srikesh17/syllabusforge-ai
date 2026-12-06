import { Router } from 'express';
import * as assessmentController from '../controllers/assessment.controller.js';
import * as exportController from '../controllers/export.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import { previewVariantQuerySchema } from '../validators/assessmentCollection.validator.js';
import { createExportSchema } from '../validators/export.validator.js';
import { exportLimiter } from '../middleware/exportRateLimit.middleware.js';

const router = Router();

router.get('/:versionId/preview', requireAuth, validateQuery(previewVariantQuerySchema), assessmentController.previewVersion);
router.post('/:versionId/export', requireAuth, verifyCsrf, exportLimiter, validateBody(createExportSchema), exportController.exportVersion);

export default router;
