export function compareQuestionRevisions(originalRevision, revisedRevision, originalAudit, revisedAudit) {
  const orig = originalRevision?.content_snapshot || {};
  const rev = revisedRevision?.content_snapshot || {};

  const changedFields = [];
  if (orig.questionText !== rev.questionText) changedFields.push('questionText');
  if (orig.explanation !== rev.explanation) changedFields.push('explanation');
  if (orig.difficulty !== rev.difficulty) changedFields.push('difficulty');
  if (orig.bloomLevel !== rev.bloomLevel) changedFields.push('bloomLevel');
  if (JSON.stringify(orig.questionData) !== JSON.stringify(rev.questionData)) changedFields.push('questionData');
  if (JSON.stringify(orig.sourceEvidence) !== JSON.stringify(rev.sourceEvidence)) changedFields.push('sourceEvidence');

  const origIssues = originalAudit?.issues || [];
  const revIssues = revisedAudit?.issues || [];

  const revIssueKeys = new Set(revIssues.map((i) => `${i.category}:${i.affected_field || i.field || ''}`));
  const origIssueKeys = new Set(origIssues.map((i) => `${i.category}:${i.affected_field || i.field || ''}`));

  const resolvedIssues = origIssues.filter((i) => !revIssueKeys.has(`${i.category}:${i.affected_field || i.field || ''}`));
  const remainingIssues = revIssues.filter((i) => origIssueKeys.has(`${i.category}:${i.affected_field || i.field || ''}`));
  const newIssues = revIssues.filter((i) => !origIssueKeys.has(`${i.category}:${i.affected_field || i.field || ''}`));

  const scoresCompatible =
    originalAudit &&
    revisedAudit &&
    originalAudit.rubric_version === revisedAudit.rubric_version &&
    originalAudit.scoring_policy_version === revisedAudit.scoring_policy_version &&
    originalAudit.overall_score !== null &&
    revisedAudit.overall_score !== null;

  return {
    changedFields,
    scoresCompatible,
    scoreDelta: scoresCompatible
      ? Number((Number(revisedAudit.overall_score) - Number(originalAudit.overall_score)).toFixed(2))
      : null,
    resolvedIssues,
    remainingIssues,
    newIssues
  };
}
