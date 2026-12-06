import { Router } from 'express';
import * as questionController from '../controllers/question.controller.js';
import * as auditController from '../controllers/audit.controller.js';
import * as regenerationController from '../controllers/regeneration.controller.js';
import * as reviewController from '../controllers/review.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import { questionQuerySchema } from '../validators/generation.validator.js';
import { startQuestionAuditSchema, questionAuditsQuerySchema } from '../validators/audit.validator.js';
import { regenerateQuestionSchema } from '../validators/regeneration.validator.js';
import { selectActiveRevisionSchema } from '../validators/questionRevision.validator.js';
import { commitHumanRevisionSchema } from '../validators/review.validator.js';
import { criticLimiter } from '../middleware/criticRateLimit.middleware.js';

const router = Router();

router.get('/', requireAuth, validateQuery(questionQuerySchema), questionController.list);
router.get('/:id', requireAuth, questionController.getById);

router.post('/:questionId/audits', requireAuth, verifyCsrf, criticLimiter, validateBody(startQuestionAuditSchema), auditController.startQuestionAudit);
router.get('/:questionId/audits', requireAuth, validateQuery(questionAuditsQuerySchema), auditController.getQuestionAudits);

router.post('/:questionId/regenerate', requireAuth, verifyCsrf, criticLimiter, validateBody(regenerateQuestionSchema), regenerationController.regenerate);

router.get('/:questionId/revisions', requireAuth, questionController.listRevisions);
router.post('/:questionId/revisions', requireAuth, verifyCsrf, validateBody(commitHumanRevisionSchema), reviewController.commitRevision);
router.get('/:questionId/revisions/compare', requireAuth, questionController.compareRevisions);
router.get('/:questionId/revisions/:revisionId', requireAuth, questionController.getRevision);
router.patch('/:questionId/active-revision', requireAuth, verifyCsrf, validateBody(selectActiveRevisionSchema), questionController.selectActiveRevision);

export default router;
