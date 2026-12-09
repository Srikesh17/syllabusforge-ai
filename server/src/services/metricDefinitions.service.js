export const METRIC_DEFINITIONS = {
  version: '1.0',
  metrics: [
    {
      key: 'humanApprovalRate',
      name: 'Human Approval Rate',
      numerator: 'Approved unique questions',
      denominator: 'Unique questions with final approve or reject decision',
      limitation: 'Does not measure independent factual accuracy.'
    },
    {
      key: 'humanEditRate',
      name: 'Human Edit Rate',
      numerator: 'Approved questions with at least one committed human_edit revision',
      denominator: 'All approved questions in cohort',
      limitation: 'Excludes draft autosaves; edits may be stylistic or substantive.'
    },
    {
      key: 'firstPassApprovalRate',
      name: 'First-Pass Approval Rate',
      numerator: 'Approved questions without human_edit or ai_regeneration after audited output',
      denominator: 'All approved questions in cohort',
      limitation: 'Measured relative to the audited output presented to the educator.'
    },
    {
      key: 'aiAuditPassRate',
      name: 'AI Audit Pass Rate',
      numerator: 'Latest completed audits with quality_outcome = passed',
      denominator: 'Unique questions with at least one completed audit',
      limitation: 'Internal Critic signal only; not proof of factual correctness.'
    },
    {
      key: 'regenerationRate',
      name: 'Regeneration Rate',
      numerator: 'Unique questions with at least one regeneration attempt',
      denominator: 'Total generated questions in cohort',
      limitation: 'Reflects Critic-triggered or manual regeneration frequency.'
    },
    {
      key: 'exportSuccessRate',
      name: 'Export Generation Success Rate',
      numerator: 'Completed export records',
      denominator: 'Total export attempts in period',
      limitation: 'Measures server file generation, not client download completion.'
    }
  ]
};
