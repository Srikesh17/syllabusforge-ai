import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';

const router = Router();

router.get('/', requireAuth, notificationController.list);
router.patch('/:notificationId/read', requireAuth, verifyCsrf, notificationController.markRead);
router.post('/read-all', requireAuth, verifyCsrf, notificationController.markAllRead);

export default router;
