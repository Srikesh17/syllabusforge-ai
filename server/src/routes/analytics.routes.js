import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateQuery } from '../middleware/validate.middleware.js';
import { analyticsQuerySchema, analyticsExportQuerySchema } from '../validators/analytics.validator.js';

const router = Router();

router.get('/overview', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.overview);
router.get('/generation', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.generation);
router.get('/audits', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.audits);
router.get('/reviews', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.reviews);
router.get('/funnel', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.funnel);
router.get('/coverage', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.coverage);
router.get('/usage', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.usage);
router.get('/productivity', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.productivity);
router.get('/automations', requireAuth, validateQuery(analyticsQuerySchema), analyticsController.automations);
router.get('/export', requireAuth, validateQuery(analyticsExportQuerySchema), analyticsController.exportData);

export default router;
