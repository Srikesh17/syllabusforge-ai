import { ApiError } from '../utils/ApiError.js';
import * as assessmentVersionRepository from '../repositories/assessmentVersion.repository.js';

export function projectQuestionSnapshot(snapshot, variant) {
  const type = snapshot.questionType || snapshot.type || 'mcq';
  const base = {
    questionType: type,
    questionText: snapshot.questionText || snapshot.question || '',
    difficulty: snapshot.difficulty || 'medium',
    bloomLevel: snapshot.bloomLevel || 'understand',
    topic: snapshot.topic || '',
    tags: Array.isArray(snapshot.tags) ? snapshot.tags : []
  };

  if (variant === 'student') {
    if (type === 'mcq') {
      const options = Array.isArray(snapshot.questionData?.options)
        ? snapshot.questionData.options.map((opt) => ({ id: opt.id, text: opt.text }))
        : [];
      return {
        ...base,
        questionData: { options }
      };
    }
    return {
      ...base,
      questionData: {
        language: snapshot.questionData?.language || 'javascript',
        buggyCode: snapshot.questionData?.buggyCode || '',
        expectedBehavior: snapshot.questionData?.expectedBehavior || ''
      }
    };
  }

  return {
    ...base,
    questionData: snapshot.questionData || {},
    explanation: snapshot.explanation || '',
    sourceEvidence: Array.isArray(snapshot.sourceEvidence) ? snapshot.sourceEvidence : []
  };
}

export function buildProjectedAssessment(version, items, variant) {
  const projectedItems = items.map((item) => ({
    position: item.position,
    marks: Number(item.marks || 0),
    questionId: item.question_id,
    ...(variant === 'educator' ? { questionRevisionId: item.question_revision_id } : {}),
    ...projectQuestionSnapshot(item.question_snapshot || {}, variant)
  }));

  return {
    versionId: version.id,
    assessmentId: version.assessment_id,
    versionNumber: version.version_number,
    variant,
    title: version.title,
    description: version.description,
    subject: version.subject,
    targetAudience: version.target_audience,
    instructions: version.instructions,
    questionCount: version.question_count,
    totalMarks: Number(version.total_marks || 0),
    compositionSummary: version.composition_summary,
    publishedAt: version.published_at,
    items: projectedItems
  };
}

export async function getVersionPreview(userId, versionId, variant = 'student') {
  const version = await assessmentVersionRepository.findVersionById(versionId, userId);
  if (!version) {
    throw new ApiError(404, 'Published assessment version not found or access denied.');
  }
  const items = await assessmentVersionRepository.listVersionItems(versionId);
  return buildProjectedAssessment(version, items, variant);
}
