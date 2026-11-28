import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/overview', requireAuth, dashboardController.getOverview);
router.get('/recent-documents', requireAuth, dashboardController.getRecentDocuments);
router.get('/activity', requireAuth, dashboardController.getActivity);

export default router;
