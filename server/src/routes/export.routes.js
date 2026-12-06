import { Router } from 'express';
import * as exportController from '../controllers/export.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateQuery } from '../middleware/validate.middleware.js';
import { listExportsQuerySchema } from '../validators/export.validator.js';

const router = Router();

router.get('/', requireAuth, validateQuery(listExportsQuerySchema), exportController.list);
router.get('/:exportId', requireAuth, exportController.getById);

export default router;
