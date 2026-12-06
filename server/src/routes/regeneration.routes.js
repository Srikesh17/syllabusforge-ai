import { Router } from 'express';
import * as regenerationController from '../controllers/regeneration.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/:id', requireAuth, regenerationController.getStatus);

export default router;
