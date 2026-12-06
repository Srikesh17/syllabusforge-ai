import { Router } from 'express';
import * as reviewSessionController from '../controllers/reviewSession.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { reviewHeartbeatSchema } from '../validators/review.validator.js';

const router = Router();

router.post('/:sessionId/heartbeat', requireAuth, verifyCsrf, validateBody(reviewHeartbeatSchema), reviewSessionController.heartbeat);
router.post('/:sessionId/end', requireAuth, verifyCsrf, reviewSessionController.endSession);

export default router;
