import { ApiError } from '../utils/ApiError.js';
import * as assessmentRepository from '../repositories/assessment.repository.js';
import * as assessmentVersionRepository from '../repositories/assessmentVersion.repository.js';
import { logActivity } from './activity.service.js';

export async function publishAssessment(userId, assessmentId) {
  const assessment = await assessmentRepository.findAssessmentById(assessmentId, userId);
  if (!assessment) {
    throw new ApiError(404, 'Assessment not found or access denied.');
  }

  const items = await assessmentRepository.listAssessmentItems(assessmentId);
  if (!items || items.length === 0) {
    throw new ApiError(422, 'Cannot publish an empty assessment. Add at least one approved question.');
  }

  const unapproved = items.filter((item) => item.review_status !== 'approved' || !item.approved_revision_id);
  if (unapproved.length > 0) {
    throw new ApiError(
      422,
      `${unapproved.length} question(s) in this assessment are not currently approved. Only approved questions can be published.`,
      'UNAPPROVED_QUESTIONS_IN_ASSESSMENT'
    );
  }

  const ownedApproved = await assessmentRepository.verifyOwnedApprovedQuestions(
    userId,
    items.map((i) => i.question_id)
  );
  const snapshotMap = new Map(ownedApproved.map((r) => [r.id, r]));

  const difficultyCounts = { easy: 0, medium: 0, hard: 0 };
  const typeCounts = { mcq: 0, debugging: 0 };
  const bloomCounts = {};
  let totalMarks = 0;

  const versionItems = items.map((item, idx) => {
    const owned = snapshotMap.get(item.question_id);
    const snapshot = owned?.content_snapshot || {
      questionType: item.question_type,
      questionText: item.question_text,
      difficulty: item.difficulty,
      bloomLevel: item.bloom_level,
      topic: item.topic,
      tags: item.tags,
      questionData: item.question_data,
      explanation: item.explanation,
      sourceEvidence: item.source_evidence
    };

    const marks = Number(item.marks || 0);
    totalMarks += marks;

    const qType = snapshot.questionType || item.question_type;
    const diff = snapshot.difficulty || item.difficulty;
    const bloom = snapshot.bloomLevel || item.bloom_level;

    if (typeCounts[qType] !== undefined) typeCounts[qType]++;
    if (difficultyCounts[diff] !== undefined) difficultyCounts[diff]++;
    if (bloom) bloomCounts[bloom] = (bloomCounts[bloom] || 0) + 1;

    return {
      questionId: item.question_id,
      questionRevisionId: item.approved_revision_id,
      position: idx + 1,
      marks,
      questionSnapshot: snapshot
    };
  });

  const version = await assessmentVersionRepository.publishAssessmentVersion({
    assessmentId,
    userId,
    title: assessment.title,
    description: assessment.description,
    subject: assessment.subject,
    targetAudience: assessment.target_audience,
    instructions: assessment.instructions,
    totalMarks,
    compositionSummary: {
      questionCount: versionItems.length,
      totalMarks,
      typeCounts,
      difficultyCounts,
      bloomCounts
    },
    items: versionItems
  });

  await logActivity(userId, 'assessment_published', 'assessment_version', version.id, {
    assessmentId,
    versionNumber: version.version_number,
    questionCount: versionItems.length
  });

  return version;
}
