import { matchIssuesOneToOne } from '../utils/confusionMatrix.js';

export function evaluateCriticFindings(expectedOutcome = {}, criticReport = {}) {
  const expectedIssues = Array.isArray(expectedOutcome.expectedIssues) ? expectedOutcome.expectedIssues : [];
  const predictedIssues = Array.isArray(criticReport.issues) ? criticReport.issues : [];

  const matrix = matchIssuesOneToOne(expectedIssues, predictedIssues);

  const expectedCritical = expectedIssues.filter((i) => i.severity === 'critical');
  const predictedCritical = predictedIssues.filter((i) => i.severity === 'critical');
  const criticalMatrix = matchIssuesOneToOne(expectedCritical, predictedCritical);

  return {
    ...matrix,
    criticalIssueRecall: criticalMatrix.recall,
    expectedIssueCount: expectedIssues.length,
    predictedIssueCount: predictedIssues.length
  };
}
