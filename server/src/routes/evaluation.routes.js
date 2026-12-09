import { Router } from 'express';
import * as evaluationController from '../controllers/evaluation.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/adminAuth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import { createEvaluationRunSchema, compareRunsQuerySchema } from '../validators/evaluation.validator.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/datasets', evaluationController.listDatasets);
router.get('/datasets/:datasetId', evaluationController.getDataset);
router.post('/runs', verifyCsrf, validateBody(createEvaluationRunSchema), evaluationController.createRun);
router.get('/runs', evaluationController.listRuns);
router.get('/runs/:runId', evaluationController.getRun);
router.post('/runs/:runId/cancel', verifyCsrf, evaluationController.cancelRun);
router.get('/runs/:runId/export', evaluationController.exportRun);
router.get('/compare', validateQuery(compareRunsQuerySchema), evaluationController.compareRuns);

export default router;
