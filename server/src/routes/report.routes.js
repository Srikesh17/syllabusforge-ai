import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';

const router = Router();

router.post('/weekly/generate', requireAuth, verifyCsrf, reportController.generate);
router.get('/weekly', requireAuth, reportController.list);
router.get('/weekly/:reportId', requireAuth, reportController.getById);
router.get('/weekly/:reportId/export', requireAuth, reportController.exportReport);

export default router;
