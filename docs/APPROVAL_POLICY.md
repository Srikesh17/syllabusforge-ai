# Approval Policy

Centralized in `server/src/services/approvalPolicy.service.js`:

1. **Active Revision Required:** The question must have an active revision.
2. **Completed Audit Gate:** When `APPROVAL_REQUIRE_COMPLETED_AUDIT=true`, the active revision must have a completed `audit_reports` record.
3. **Critical Issues Block:** Any `critical` audit issue whose disposition is not `fixed_by_human` or `dismissed_with_reason` blocks approval (`422 APPROVAL_POLICY_BLOCKED`).
4. **Major Issues & Overrides:** Unresolved `major` issues block approval unless `APPROVAL_ALLOW_NONCRITICAL_OVERRIDE=true` and `overrideNonCritical=true`.
5. **Minor Issues:** Produce non-blocking warnings.
