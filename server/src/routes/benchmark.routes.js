import { Router } from 'express';
import * as benchmarkController from '../controllers/benchmark.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createBenchmarkSchema, finishBenchmarkSchema } from '../validators/benchmark.validator.js';

const router = Router();

router.get('/comparison', requireAuth, benchmarkController.comparison);
router.post('/', requireAuth, verifyCsrf, validateBody(createBenchmarkSchema), benchmarkController.create);
router.get('/', requireAuth, benchmarkController.list);
router.get('/:benchmarkId', requireAuth, benchmarkController.getById);
router.post('/:benchmarkId/start', requireAuth, verifyCsrf, benchmarkController.start);
router.post('/:benchmarkId/finish', requireAuth, verifyCsrf, validateBody(finishBenchmarkSchema), benchmarkController.finish);

export default router;
