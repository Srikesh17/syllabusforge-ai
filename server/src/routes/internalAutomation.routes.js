import { Router } from 'express';
import * as automationController from '../controllers/automation.controller.js';
import { requireAutomationServiceAuth } from '../middleware/serviceAuth.middleware.js';

const router = Router();

router.use(requireAutomationServiceAuth);

router.post('/automation/claim-due', automationController.internalClaimDue);
router.get('/automation/runs/:runId/context', automationController.internalGetContext);
router.post('/automation/runs/:runId/generate', automationController.internalGenerate);
router.post('/automation/runs/:runId/audit', automationController.internalAudit);
router.post('/automation/runs/:runId/regenerate', automationController.internalRegenerate);
router.post('/automation/runs/:runId/complete', automationController.internalComplete);
router.post('/automation/runs/:runId/fail', automationController.internalFail);
router.post('/reports/generate-due', automationController.internalGenerateReports);

export default router;
