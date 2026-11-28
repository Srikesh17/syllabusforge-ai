import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { updateProfileSchema } from '../validators/user.validator.js';

const router = Router();

router.get('/me', requireAuth, userController.getProfile);
router.patch('/me', requireAuth, verifyCsrf, validateBody(updateProfileSchema), userController.updateProfile);

export default router;
