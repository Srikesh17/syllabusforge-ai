import { reviewPolicyConfig } from '../config/reviewPolicy.js';

export function evaluateApprovalEligibility({
  activeRevision,
  latestAuditReport,
  auditIssues = [],
  issueDispositions = [],
  overrideNonCritical = false,
  policyConfig = reviewPolicyConfig
}) {
  const blockingReasons = [];
  const warnings = [];
  let requiresOverride = false;

  if (!activeRevision) {
    blockingReasons.push('Active question revision is missing.');
    return { eligible: false, blockingReasons, warnings, requiresOverride };
  }

  if (policyConfig.requireCompletedAudit && !latestAuditReport) {
    blockingReasons.push('A completed AI quality audit is required before approval.');
  }

  const dispositionMap = new Map();
  for (const disp of issueDispositions) {
    dispositionMap.set(disp.audit_issue_id || disp.auditIssueId, disp);
  }

  const unresolvedCritical = [];
  const unresolvedMajor = [];
  const unresolvedMinor = [];

  for (const issue of auditIssues) {
    const disp = dispositionMap.get(issue.id);
    const status = disp?.disposition || 'open';
    const isResolved = status === 'fixed_by_human' || status === 'dismissed_with_reason';
    if (isResolved) {
      continue;
    }
    if (issue.severity === 'critical') {
      unresolvedCritical.push(issue);
    } else if (issue.severity === 'major') {
      unresolvedMajor.push(issue);
    } else {
      unresolvedMinor.push(issue);
    }
  }

  if (unresolvedCritical.length > 0) {
    blockingReasons.push(
      `There are ${unresolvedCritical.length} unresolved critical audit issue(s) that must be fixed or dismissed with a reason.`
    );
  } else if (latestAuditReport?.quality_outcome === 'critical_issues' && auditIssues.length === 0) {
    blockingReasons.push('Latest audit report flagged critical issues.');
  }

  const hasNeedsRevisionOutcome = latestAuditReport?.quality_outcome === 'needs_revision';
  if (unresolvedMajor.length > 0 || hasNeedsRevisionOutcome) {
    if (policyConfig.allowNonCriticalOverride && overrideNonCritical) {
      warnings.push('Non-critical audit issues were overridden during human approval.');
    } else if (policyConfig.allowNonCriticalOverride) {
      requiresOverride = true;
      blockingReasons.push(
        'Unresolved major audit issues or needs-revision outcome require explicit override confirmation.'
      );
    } else if (unresolvedMajor.length > 0) {
      blockingReasons.push(
        `There are ${unresolvedMajor.length} unresolved major audit issue(s) that must be resolved before approval.`
      );
    } else {
      warnings.push('Audit outcome is needs_revision, but no major/critical issues remain unresolved.');
    }
  }

  if (unresolvedMinor.length > 0) {
    warnings.push(`${unresolvedMinor.length} minor audit suggestion(s) remain open.`);
  }

  return {
    eligible: blockingReasons.length === 0,
    blockingReasons,
    warnings,
    requiresOverride
  };
}
