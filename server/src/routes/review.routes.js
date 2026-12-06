import { Router } from 'express';
import * as reviewController from '../controllers/review.controller.js';
import * as reviewSessionController from '../controllers/reviewSession.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { verifyCsrf } from '../middleware/csrf.middleware.js';
import { validateBody, validateQuery } from '../middleware/validate.middleware.js';
import {
  reviewQueueQuerySchema,
  saveReviewDraftSchema,
  approveQuestionSchema,
  rejectQuestionSchema,
  requestChangesSchema,
  reopenReviewSchema,
  bulkReviewSchema,
  updateIssueDispositionSchema
} from '../validators/review.validator.js';

const router = Router();

router.get('/', requireAuth, validateQuery(reviewQueueQuerySchema), reviewController.listQueue);
router.post('/bulk', requireAuth, verifyCsrf, validateBody(bulkReviewSchema), reviewController.bulkAction);
router.patch('/issues/:issueId/disposition', requireAuth, verifyCsrf, validateBody(updateIssueDispositionSchema), reviewController.updateIssueDisposition);

router.get('/:questionId', requireAuth, reviewController.getDetail);
router.post('/:questionId/start', requireAuth, verifyCsrf, reviewController.start);
router.get('/:questionId/draft', requireAuth, reviewController.getDraft);
router.put('/:questionId/draft', requireAuth, verifyCsrf, validateBody(saveReviewDraftSchema), reviewController.saveDraft);
router.delete('/:questionId/draft', requireAuth, verifyCsrf, reviewController.discardDraft);
router.post('/:questionId/approve', requireAuth, verifyCsrf, validateBody(approveQuestionSchema), reviewController.approve);
router.post('/:questionId/reject', requireAuth, verifyCsrf, validateBody(rejectQuestionSchema), reviewController.reject);
router.post('/:questionId/request-changes', requireAuth, verifyCsrf, validateBody(requestChangesSchema), reviewController.requestChanges);
router.post('/:questionId/reopen', requireAuth, verifyCsrf, validateBody(reopenReviewSchema), reviewController.reopen);
router.post('/:questionId/sessions', requireAuth, verifyCsrf, reviewSessionController.startSession);

export default router;
