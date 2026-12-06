import {
  RUBRIC_WEIGHTS,
  ESSENTIAL_DIMENSIONS,
  MINIMUM_CATEGORY_SEVERITY,
  QUALITY_THRESHOLDS,
  RUBRIC_VERSION,
  SCORING_POLICY_VERSION
} from '../config/auditPolicy.js';

const SEVERITY_RANK = { minor: 1, major: 2, critical: 3 };

export function enforceMinimumSeverities(issues = []) {
  return issues.map((issue) => {
    const minSeverity = MINIMUM_CATEGORY_SEVERITY[issue.category];
    if (minSeverity && SEVERITY_RANK[issue.severity] < SEVERITY_RANK[minSeverity]) {
      return { ...issue, severity: minSeverity };
    }
    return issue;
  });
}

export function calculateQualityAssessment(auditPayload) {
  const dimensions = auditPayload.dimensions || {};
  const normalizedIssues = enforceMinimumSeverities(auditPayload.issues || []);

  let missingEssential = false;
  for (const ess of ESSENTIAL_DIMENSIONS) {
    const val = dimensions[ess];
    if (val === null || val === undefined || Number.isNaN(Number(val))) {
      missingEssential = true;
    }
  }

  let weightedSum = 0;
  let applicableWeightSum = 0;

  for (const [dim, weight] of Object.entries(RUBRIC_WEIGHTS)) {
    const val = dimensions[dim];
    if (val !== null && val !== undefined && !Number.isNaN(Number(val))) {
      const clamped = Math.max(0, Math.min(100, Number(val)));
      weightedSum += clamped * weight;
      applicableWeightSum += weight;
    }
  }

  const overallScore =
    applicableWeightSum > 0 && !missingEssential
      ? Number((weightedSum / applicableWeightSum).toFixed(2))
      : null;

  const hasCriticalIssue = normalizedIssues.some((i) => i.severity === 'critical');
  const hasMajorIssue = normalizedIssues.some((i) => i.severity === 'major');

  let essentialBelowThreshold = false;
  if (!missingEssential) {
    for (const ess of ESSENTIAL_DIMENSIONS) {
      if (Number(dimensions[ess]) < QUALITY_THRESHOLDS.minEssentialDimensionScore) {
        essentialBelowThreshold = true;
      }
    }
  }

  let qualityOutcome = 'inconclusive';

  if (hasCriticalIssue) {
    qualityOutcome = 'critical_issues';
  } else if (auditPayload.assessment === 'inconclusive' || missingEssential || overallScore === null) {
    qualityOutcome = 'inconclusive';
  } else if (overallScore < QUALITY_THRESHOLDS.criticalScore) {
    qualityOutcome = 'critical_issues';
  } else if (
    overallScore < QUALITY_THRESHOLDS.passScore ||
    hasMajorIssue ||
    essentialBelowThreshold
  ) {
    qualityOutcome = 'needs_revision';
  } else {
    qualityOutcome = 'passed';
  }

  return {
    overallScore,
    qualityOutcome,
    issues: normalizedIssues,
    rubricVersion: RUBRIC_VERSION,
    scoringPolicyVersion: SCORING_POLICY_VERSION
  };
}
