import { Router } from 'express';
import * as documentController from '../controllers/document.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import { createDocumentSchema, updateDocumentSchema, documentQuerySchema } from '../validators/document.validator.js';

const router = Router();

router.post('/', requireAuth, verifyCsrf, validateBody(createDocumentSchema), documentController.create);
router.get('/', requireAuth, validateQuery(documentQuerySchema), documentController.list);
router.get('/:id', requireAuth, documentController.getById);
router.patch('/:id', requireAuth, verifyCsrf, validateBody(updateDocumentSchema), documentController.update);
router.delete('/:id', requireAuth, verifyCsrf, documentController.remove);
router.post('/:id/duplicate', requireAuth, verifyCsrf, documentController.duplicate);

export default router;
