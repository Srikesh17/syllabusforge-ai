import { ApiError } from '../utils/ApiError.js';
import { reviewPolicyConfig } from '../config/reviewPolicy.js';
import * as assessmentRepository from '../repositories/assessment.repository.js';
import * as assessmentVersionRepository from '../repositories/assessmentVersion.repository.js';
import { logActivity } from './activity.service.js';

export async function createAssessment(userId, payload) {
  const assessment = await assessmentRepository.createAssessment(userId, payload);
  await logActivity(userId, 'assessment_created', 'assessment', assessment.id, { title: assessment.title });
  return assessment;
}

export async function listAssessments(userId) {
  return assessmentRepository.listAssessments(userId);
}

export async function getAssessmentDetail(userId, assessmentId) {
  const assessment = await assessmentRepository.findAssessmentById(assessmentId, userId);
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found or access denied.');
  }
  const [items, versions] = await Promise.all([
    assessmentRepository.listAssessmentItems(assessmentId),
    assessmentVersionRepository.listVersionsByAssessmentId(assessmentId, userId)
  ]);

  const totalMarks = items.reduce((sum, item) => sum + Number(item.marks || 0), 0);

  return {
    assessment,
    items,
    versions,
    summary: {
      questionCount: items.length,
      totalMarks
    }
  };
}

export async function updateAssessment(userId, assessmentId, updates) {
  const existing = await assessmentRepository.findAssessmentById(assessmentId, userId);
  if (!existing) {
    throw new ApiError(404, 'Assessment not found or access denied.');
  }
  return assessmentRepository.updateAssessment(assessmentId, userId, updates);
}

export async function deleteAssessment(userId, assessmentId) {
  const deleted = await assessmentRepository.deleteAssessment(assessmentId, userId);
  if (!deleted) {
    throw new ApiError(404, 'Assessment not found or access denied.');
  }
  return { deleted: true, id: assessmentId };
}

export async function updateAssessmentItems(userId, assessmentId, items) {
  const existing = await assessmentRepository.findAssessmentById(assessmentId, userId);
  if (!existing) {
    throw new ApiError(404, 'Assessment not found or access denied.');
  }

  if (items.length > reviewPolicyConfig.assessmentMaxQuestions) {
    throw new ApiError(400, `An assessment cannot exceed ${reviewPolicyConfig.assessmentMaxQuestions} questions.`);
  }

  const seen = new Set();
  for (const item of items) {
    if (seen.has(item.questionId)) {
      throw new ApiError(400, 'Duplicate question in assessment items list.');
    }
    seen.add(item.questionId);
  }

  if (items.length > 0) {
    const ownedRows = await assessmentRepository.verifyOwnedApprovedQuestions(
      userId,
      items.map((i) => i.questionId)
    );
    const ownedMap = new Map(ownedRows.map((r) => [r.id, r]));

    for (const item of items) {
      const row = ownedMap.get(item.questionId);
      if (!row) {
        throw new ApiError(404, `Question ${item.questionId} not found or access denied.`);
      }
      if (row.review_status !== 'approved' || !row.approved_revision_id) {
        throw new ApiError(
          422,
          'Only human-approved questions can be added to an assessment.',
          'UNAPPROVED_QUESTION_BLOCKED'
        );
      }
    }
  }

  await assessmentRepository.replaceAssessmentItems(assessmentId, items);
  return getAssessmentDetail(userId, assessmentId);
}
