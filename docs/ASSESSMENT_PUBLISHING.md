# Assessment Publishing

## Collections & Approved Question Enforcement

Educators create assessment collections in `assessments` and curate ordered items in `assessment_items`. Only questions with `review_status = 'approved'` and a non-null `approved_revision_id` can be added or published.

## Immutable Published Versions

Publishing (`POST /api/assessments/:assessmentId/publish`) creates an immutable `assessment_versions` record and freezes each question's approved `content_snapshot` into `assessment_version_items`. Subsequent edits to the draft assessment or question bank never mutate previously published versions.
