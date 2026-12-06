import crypto from 'node:crypto';
import { setPool } from '../src/config/db.js';

export function setupTestDatabase() {
  const users = new Map();
  const profiles = new Map();
  const documents = new Map();
  const activities = [];
  const batches = new Map();
  const snapshots = new Map();
  const questions = new Map();
  const attempts = [];
  const dailyUsage = new Map();
  const revisions = new Map();
  const auditJobs = new Map();
  const auditReports = new Map();
  const auditIssues = [];
  const regenerations = new Map();
  const reviewStates = new Map();
  const reviewDecisions = [];
  const reviewDrafts = new Map();
  const issueDispositions = new Map();
  const reviewSessions = new Map();
  const assessments = new Map();
  const assessmentItems = [];
  const assessmentVersions = new Map();
  const assessmentVersionItems = [];
  const assessmentExports = new Map();

  const mockPool = {
    async query(sql, params = []) {
      const normalizedSql = sql.trim();

      if (normalizedSql.startsWith('INSERT INTO users')) {
        const [fullName, email, passwordHash] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const user = { id, full_name: fullName, email: email.toLowerCase(), password_hash: passwordHash, role: 'educator', created_at: now, updated_at: now };
        users.set(id, user);
        return { rows: [{ id, full_name: fullName, email: user.email, role: 'educator', created_at: now, updated_at: now }] };
      }

      if (normalizedSql.startsWith('SELECT id, full_name, email, password_hash, role')) {
        const [email] = params;
        for (const u of users.values()) {
          if (u.email.toLowerCase() === email.toLowerCase()) return { rows: [{ ...u }] };
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('SELECT id, full_name, email, role')) {
        const [id] = params;
        const u = users.get(id);
        return u ? { rows: [{ id: u.id, full_name: u.full_name, email: u.email, role: u.role, created_at: u.created_at, updated_at: u.updated_at }] } : { rows: [] };
      }

      if (normalizedSql.startsWith('UPDATE users')) {
        const [fullName, id] = params;
        const u = users.get(id);
        if (u) {
          u.full_name = fullName;
          u.updated_at = new Date().toISOString();
          return { rows: [{ id: u.id, full_name: u.full_name, email: u.email, role: u.role, created_at: u.created_at, updated_at: u.updated_at }] };
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('INSERT INTO user_profiles')) {
        const [userId, organization, designation, specialization, bio, timezone] = params;
        const now = new Date().toISOString();
        const profile = { user_id: userId, organization: organization || '', designation: designation || '', specialization: specialization || '', bio: bio || '', avatar_url: null, timezone: timezone || 'UTC', updated_at: now };
        profiles.set(userId, profile);
        return { rows: [{ ...profile }] };
      }

      if (normalizedSql.startsWith('SELECT user_id, organization')) {
        const [userId] = params;
        const p = profiles.get(userId);
        return { rows: p ? [{ ...p }] : [] };
      }

      if (normalizedSql.startsWith('UPDATE user_profiles')) {
        const userId = params[0];
        const p = profiles.get(userId) || { user_id: userId, organization: '', designation: '', specialization: '', bio: '', avatar_url: null, timezone: 'UTC' };
        let paramIdx = 1;
        if (sql.includes('organization =')) p.organization = params[paramIdx++];
        if (sql.includes('designation =')) p.designation = params[paramIdx++];
        if (sql.includes('specialization =')) p.specialization = params[paramIdx++];
        if (sql.includes('bio =')) p.bio = params[paramIdx++];
        if (sql.includes('timezone =')) p.timezone = params[paramIdx++];
        p.updated_at = new Date().toISOString();
        profiles.set(userId, p);
        return { rows: [{ ...p }] };
      }

      if (normalizedSql.startsWith('INSERT INTO documents')) {
        const [userId, title, subject, topic, content, learningObjectives, tags, status] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const doc = { id, user_id: userId, title, subject: subject || '', topic: topic || '', content: content || '', learning_objectives: learningObjectives || '', tags: tags || [], status: status || 'draft', version: 1, created_at: now, updated_at: now };
        documents.set(id, doc);
        return { rows: [{ ...doc }] };
      }

      if (normalizedSql.includes('FROM documents') && normalizedSql.startsWith('SELECT id, user_id, title, subject, topic, content')) {
        const [id] = params;
        const d = documents.get(id);
        return { rows: d ? [{ ...d }] : [] };
      }

      if (normalizedSql.startsWith('SELECT COUNT(*)::int as total FROM documents')) {
        const userId = params[0];
        const userDocs = Array.from(documents.values()).filter((d) => {
          if (d.user_id !== userId) return false;
          if (sql.includes("status != 'archived'") && d.status === 'archived') return false;
          return true;
        });
        return { rows: [{ total: userDocs.length }] };
      }

      if (normalizedSql.includes('SUBSTRING(content FROM 1 FOR 250) as content_preview')) {
        const userId = params[0];
        const userDocs = Array.from(documents.values()).filter((d) => {
          if (d.user_id !== userId) return false;
          if (sql.includes("status != 'archived'") && d.status === 'archived') return false;
          return true;
        });
        return { rows: userDocs.map((d) => ({ ...d, content_preview: d.content.slice(0, 250), content_length: d.content.length })) };
      }

      if (normalizedSql.startsWith('UPDATE documents')) {
        const [id, userId, expectedVersion] = params;
        const doc = documents.get(id);
        if (!doc || doc.user_id !== userId || doc.version !== expectedVersion) return { rows: [] };
        let pIdx = 3;
        if (sql.includes('title =')) doc.title = params[pIdx++];
        if (sql.includes('subject =')) doc.subject = params[pIdx++];
        if (sql.includes('topic =')) doc.topic = params[pIdx++];
        if (sql.includes('content =')) doc.content = params[pIdx++];
        if (sql.includes('learning_objectives =')) doc.learning_objectives = params[pIdx++];
        if (sql.includes('tags =')) doc.tags = params[pIdx++];
        if (sql.includes('status =')) doc.status = params[pIdx++];
        doc.version += 1;
        doc.updated_at = new Date().toISOString();
        documents.set(id, doc);
        return { rows: [{ ...doc }] };
      }

      if (normalizedSql.startsWith('DELETE FROM documents')) {
        const [id, userId] = params;
        const doc = documents.get(id);
        if (doc && doc.user_id === userId) {
          documents.delete(id);
          return { rowCount: 1, rows: [{ id }] };
        }
        return { rowCount: 0, rows: [] };
      }

      if (normalizedSql.startsWith('INSERT INTO user_activity')) {
        const [userId, eventType, entityType, entityId, metadataStr] = params;
        const act = { id: activities.length + 1, user_id: userId, event_type: eventType, entity_type: entityType, entity_id: entityId, metadata: JSON.parse(metadataStr || '{}'), created_at: new Date().toISOString() };
        activities.push(act);
        return { rows: [act] };
      }

      if (normalizedSql.startsWith('SELECT id, user_id, event_type, entity_type')) {
        const [userId, limit] = params;
        return { rows: activities.filter((a) => a.user_id === userId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, limit) };
      }

      if (normalizedSql.includes("COUNT(CASE WHEN status = 'draft'")) {
        const [userId] = params;
        const userDocs = Array.from(documents.values()).filter((d) => d.user_id === userId);
        return { rows: [{ total_documents: userDocs.length, draft_documents: userDocs.filter((d) => d.status === 'draft').length, ready_documents: userDocs.filter((d) => d.status === 'ready').length, archived_documents: userDocs.filter((d) => d.status === 'archived').length }] };
      }

      if (normalizedSql.includes("COUNT(CASE WHEN status = 'completed'")) {
        const [userId] = params;
        const userBatches = Array.from(batches.values()).filter((b) => b.user_id === userId);
        return { rows: [{ total_batches: userBatches.length, completed_batches: userBatches.filter((b) => b.status === 'completed').length }] };
      }

      if (normalizedSql.includes('COUNT(CASE WHEN q.question_type =')) {
        const [userId] = params;
        const userQs = Array.from(questions.values()).filter((q) => { const b = batches.get(q.batch_id); return b && b.user_id === userId; });
        return { rows: [{ total_questions: userQs.length, mcq_count: userQs.filter((q) => q.question_type === 'mcq').length, debugging_count: userQs.filter((q) => q.question_type === 'debugging').length, easy_count: userQs.filter((q) => q.difficulty === 'easy').length, medium_count: userQs.filter((q) => q.difficulty === 'medium').length, hard_count: userQs.filter((q) => q.difficulty === 'hard').length }] };
      }

      if (normalizedSql.includes('COUNT(ar.id)::int AS audited_questions')) {
        const [userId] = params;
        const userQs = Array.from(questions.values()).filter((q) => { const b = batches.get(q.batch_id); return b && b.user_id === userId; });
        let audited = 0, passed = 0, needsRev = 0, crit = 0, inconc = 0, scoreSum = 0, scoreCount = 0;
        for (const q of userQs) {
          const reps = Array.from(auditReports.values()).filter((r) => r.question_revision_id === q.active_revision_id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
          const ar = reps[0];
          if (ar) {
            audited++;
            if (ar.quality_outcome === 'passed') passed++;
            if (ar.quality_outcome === 'needs_revision') needsRev++;
            if (ar.quality_outcome === 'critical_issues') crit++;
            if (ar.quality_outcome === 'inconclusive') inconc++;
            if (ar.overall_score !== null) { scoreSum += Number(ar.overall_score); scoreCount++; }
          }
        }
        return { rows: [{ audited_questions: audited, audit_passed_count: passed, audit_needs_revision_count: needsRev, audit_critical_issues_count: crit, audit_inconclusive_count: inconc, average_audit_score: scoreCount > 0 ? Number((scoreSum / scoreCount).toFixed(2)) : null }] };
      }

      if (normalizedSql.includes('SUBSTRING(content FROM 1 FOR 150) as content_preview')) {
        const [userId, limit] = params;
        return { rows: Array.from(documents.values()).filter((d) => d.user_id === userId && d.status !== 'archived').sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, limit).map((d) => ({ ...d, content_preview: d.content.slice(0, 150) })) };
      }

      if (normalizedSql.includes('FROM generation_batches') && normalizedSql.includes('WHERE user_id = $1 AND request_id = $2')) {
        const [userId, requestId] = params;
        for (const b of batches.values()) if (b.user_id === userId && b.request_id === requestId) return { rows: [{ ...b }] };
        return { rows: [] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('WHERE gb.id = $1 AND gb.user_id = $2')) {
        const [batchId, userId] = params;
        const b = batches.get(batchId);
        if (!b || b.user_id !== userId) return { rows: [] };
        return { rows: [{ ...b, document_title: snapshots.get(batchId)?.document_title || null }] };
      }

      if (normalizedSql.startsWith('INSERT INTO generation_batches')) {
        const [userId, documentId, requestId, assessmentTitle, documentVersion, sourceContentHash, configurationStr, requestedCount, modelName, promptVersion] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const batch = { id, user_id: userId, document_id: documentId, request_id: requestId, assessment_title: assessmentTitle, document_version: documentVersion, source_content_hash: sourceContentHash, configuration: JSON.parse(configurationStr), status: 'processing', requested_count: requestedCount, generated_count: 0, model_name: modelName, prompt_version: promptVersion, input_tokens: null, output_tokens: null, latency_ms: null, error_code: null, created_at: now, started_at: now, completed_at: null };
        batches.set(id, batch);
        return { rows: [{ ...batch }] };
      }

      if (normalizedSql.startsWith('UPDATE generation_batches') && normalizedSql.includes("status = 'completed'")) {
        const [batchId, generatedCount, inputTokens, outputTokens, latencyMs] = params;
        const b = batches.get(batchId);
        if (!b || !['pending', 'processing'].includes(b.status)) return { rows: [] };
        b.status = 'completed'; b.generated_count = generatedCount; b.input_tokens = inputTokens; b.output_tokens = outputTokens; b.latency_ms = latencyMs; b.error_code = null; b.completed_at = new Date().toISOString();
        batches.set(batchId, b);
        return { rows: [{ ...b }] };
      }

      if (normalizedSql.startsWith('UPDATE generation_batches') && normalizedSql.includes('SET status = $2')) {
        const [batchId, status, errorCode, inputTokens, outputTokens, latencyMs] = params;
        const b = batches.get(batchId);
        if (!b) return { rows: [] };
        b.status = status; b.error_code = errorCode; b.input_tokens = inputTokens; b.output_tokens = outputTokens; b.latency_ms = latencyMs; b.completed_at = new Date().toISOString();
        batches.set(batchId, b);
        return { rows: [{ ...b }] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('SELECT COUNT(*)::int AS total')) {
        const userId = params[0];
        return { rows: [{ total: Array.from(batches.values()).filter((b) => b.user_id === userId).length }] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('ORDER BY')) {
        const userId = params[0];
        return { rows: Array.from(batches.values()).filter((b) => b.user_id === userId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((b) => ({ ...b, document_title: snapshots.get(b.id)?.document_title || null })) };
      }

      if (normalizedSql.includes('AS active_count') && normalizedSql.includes('generation_batches')) {
        const [userId] = params;
        return { rows: [{ active_count: Array.from(batches.values()).filter((b) => b.user_id === userId && b.status === 'processing').length }] };
      }

      if (normalizedSql.startsWith('INSERT INTO ai_daily_usage')) {
        const [userId, dailyLimit] = params;
        const current = dailyUsage.get(userId) || { batches_count: 0, tokens_used: 0 };
        if (current.batches_count >= dailyLimit) return { rows: [] };
        current.batches_count += 1;
        dailyUsage.set(userId, current);
        return { rows: [{ ...current }] };
      }

      if (normalizedSql.startsWith('UPDATE ai_daily_usage')) {
        const [userId, tokens] = params;
        const current = dailyUsage.get(userId) || { batches_count: 0, tokens_used: 0 };
        current.tokens_used += tokens;
        dailyUsage.set(userId, current);
        return { rows: [{ ...current }] };
      }

      if (normalizedSql.includes('AS total_tokens') && normalizedSql.includes('ai_daily_usage')) {
        let sum = 0;
        for (const u of dailyUsage.values()) sum += u.tokens_used;
        return { rows: [{ total_tokens: sum }] };
      }

      if (normalizedSql.startsWith('INSERT INTO generation_source_snapshots')) {
        const [batchId, documentTitle, documentVersion, sourceContent, sourceSectionsStr, sourceContentHash] = params;
        const snap = { batch_id: batchId, document_title: documentTitle, document_version: documentVersion, source_content: sourceContent, source_sections: JSON.parse(sourceSectionsStr), source_content_hash: sourceContentHash, created_at: new Date().toISOString() };
        snapshots.set(batchId, snap);
        return { rows: [{ ...snap }] };
      }

      if (normalizedSql.includes('FROM generation_source_snapshots gss')) {
        const [batchId, userId] = params;
        const b = batches.get(batchId);
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(batchId);
        return { rows: snap ? [{ ...snap }] : [] };
      }

      if (normalizedSql.startsWith('INSERT INTO questions')) {
        const [batchId, questionType, questionText, difficulty, bloomLevel, topic, tags, questionDataStr, explanation, sourceEvidenceStr, position] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const q = { id, batch_id: batchId, question_type: questionType, question_text: questionText, difficulty, bloom_level: bloomLevel, topic, tags, question_data: JSON.parse(questionDataStr), explanation, source_evidence: JSON.parse(sourceEvidenceStr), status: 'generated', position, active_revision_id: null, created_at: now, updated_at: now };
        questions.set(id, q);
        return { rows: [{ ...q }] };
      }

      if (normalizedSql.startsWith('UPDATE questions SET active_revision_id = $2 WHERE id = $1')) {
        const [qId, revId] = params;
        const q = questions.get(qId);
        if (q) { q.active_revision_id = revId; q.updated_at = new Date().toISOString(); }
        return { rows: q ? [{ ...q }] : [] };
      }

      if (normalizedSql.startsWith('UPDATE questions') && normalizedSql.includes('SET active_revision_id = $2')) {
        const [qId, revId, expected] = params;
        const q = questions.get(qId);
        if (!q) return { rows: [] };
        if (expected !== undefined && q.active_revision_id !== expected) return { rows: [] };
        q.active_revision_id = revId;
        q.updated_at = new Date().toISOString();
        return { rows: [{ id: q.id, active_revision_id: q.active_revision_id, updated_at: q.updated_at }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('WHERE q.batch_id = $1 AND gb.user_id = $2')) {
        const [batchId, userId] = params;
        const b = batches.get(batchId);
        if (!b || b.user_id !== userId) return { rows: [] };
        return {
          rows: Array.from(questions.values())
            .filter((q) => q.batch_id === batchId)
            .sort((a, b2) => a.position - b2.position)
            .map((q) => {
              const ar = Array.from(auditReports.values()).filter((r) => r.question_revision_id === q.active_revision_id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
              return { ...q, latest_audit_report_id: ar?.id || null, latest_audit_score: ar?.overall_score ?? null, latest_quality_outcome: ar?.quality_outcome || null };
            })
        };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('WHERE q.id = $1 AND gb.user_id = $2')) {
        const [questionId, userId] = params;
        const q = questions.get(questionId);
        if (!q) return { rows: [] };
        const b = batches.get(q.batch_id);
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(b.id);
        return { rows: [{ ...q, assessment_title: b.assessment_title, document_id: b.document_id, document_version: b.document_version, configuration: b.configuration, document_title: snap?.document_title || null, source_sections: snap?.source_sections || [] }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('SELECT COUNT(*)::int AS total') && !normalizedSql.includes('audit_reports')) {
        const userId = params[0];
        return { rows: [{ total: Array.from(questions.values()).filter((q) => { const b = batches.get(q.batch_id); return b && b.user_id === userId; }).length }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('ORDER BY') && !normalizedSql.includes('AS critical_issue_count')) {
        const userId = params[0];
        return { rows: Array.from(questions.values()).filter((q) => { const b = batches.get(q.batch_id); return b && b.user_id === userId; }).map((q) => ({ ...q, assessment_title: batches.get(q.batch_id)?.assessment_title || '', document_title: snapshots.get(q.batch_id)?.document_title || '' })) };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('AS critical_issue_count') && !normalizedSql.includes('AS audited_questions')) {
        const userId = params[0];
        const userQs = Array.from(questions.values()).filter((q) => { const b = batches.get(q.batch_id); return b && b.user_id === userId; });
        return {
          rows: userQs.map((q) => {
            const b = batches.get(q.batch_id);
            const rev = revisions.get(q.active_revision_id);
            const ar = Array.from(auditReports.values()).filter((r) => r.question_revision_id === q.active_revision_id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
            const aj = Array.from(auditJobs.values()).filter((j) => j.question_revision_id === q.active_revision_id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
            const issuesForAr = ar ? auditIssues.filter((i) => i.audit_report_id === ar.id) : [];
            return {
              ...q,
              question_id: q.id,
              assessment_title: b.assessment_title,
              revision_id: rev?.id || q.active_revision_id,
              revision_number: rev?.revision_number || 1,
              audit_report_id: ar?.id || null,
              latest_audit_report_id: ar?.id || null,
              overall_score: ar?.overall_score ?? null,
              latest_audit_score: ar?.overall_score ?? null,
              quality_outcome: ar?.quality_outcome || null,
              latest_quality_outcome: ar?.quality_outcome || null,
              audited_at: ar?.created_at || null,
              latest_job_id: aj?.id || null,
              latest_job_status: aj?.status || null,
              latest_job_error: aj?.error_code || null,
              critical_issue_count: issuesForAr.filter((i) => i.severity === 'critical').length,
              major_issue_count: issuesForAr.filter((i) => i.severity === 'major').length
            };
          })
        };
      }

      if (normalizedSql.startsWith('INSERT INTO generation_attempts')) {
        const [batchId, attemptNumber, modelName, promptVersion, status, errorCategory, inputTokens, outputTokens, latencyMs] = params;
        const attempt = { id: attempts.length + 1, batch_id: batchId, attempt_number: attemptNumber, model_name: modelName, prompt_version: promptVersion, status, error_category: errorCategory, input_tokens: inputTokens, output_tokens: outputTokens, latency_ms: latencyMs, created_at: new Date().toISOString() };
        attempts.push(attempt);
        return { rows: [attempt] };
      }

      if (normalizedSql.startsWith('INSERT INTO question_revisions')) {
        const [questionId, revisionNumber, parentRevisionId, revisionOrigin, contentSnapshotStr, contentHash, createdBy, editReason] = params;
        const id = crypto.randomUUID();
        const rev = { id, question_id: questionId, revision_number: revisionNumber, parent_revision_id: parentRevisionId, revision_origin: revisionOrigin, content_snapshot: JSON.parse(contentSnapshotStr), content_hash: contentHash, created_by: createdBy || null, edit_reason: editReason || null, created_at: new Date().toISOString() };
        revisions.set(id, rev);
        return { rows: [{ ...rev }] };
      }

      if (normalizedSql.includes('MAX(revision_number)')) {
        const [qId] = params;
        const maxRev = Array.from(revisions.values()).filter((r) => r.question_id === qId).reduce((m, r) => Math.max(m, r.revision_number), 0);
        return { rows: [{ next_rev: maxRev + 1 }] };
      }

      if (normalizedSql.includes('FROM question_revisions qr') && normalizedSql.includes('WHERE qr.id = $1 AND gb.user_id = $2')) {
        const [revId, userId] = params;
        const rev = revisions.get(revId);
        if (!rev) return { rows: [] };
        const q = questions.get(rev.question_id);
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(b.id);
        return { rows: [{ ...rev, batch_id: b.id, user_id: b.user_id, assessment_title: b.assessment_title, configuration: b.configuration, document_title: snap?.document_title || null, document_version: snap?.document_version || 1, source_sections: snap?.source_sections || [] }] };
      }

      if (normalizedSql.includes('FROM question_revisions qr') && normalizedSql.includes('WHERE qr.question_id = $1 AND gb.user_id = $2')) {
        const [qId, userId] = params;
        const q = questions.get(qId);
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        return {
          rows: Array.from(revisions.values())
            .filter((r) => r.question_id === qId)
            .sort((a, b2) => b2.revision_number - a.revision_number)
            .map((r) => {
              const ar = Array.from(auditReports.values()).filter((rep) => rep.question_revision_id === r.id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
              return { ...r, latest_audit_report_id: ar?.id || null, latest_audit_score: ar?.overall_score ?? null, latest_quality_outcome: ar?.quality_outcome || null, latest_rubric_version: ar?.rubric_version || null, latest_scoring_policy_version: ar?.scoring_policy_version || null };
            })
        };
      }

      if (normalizedSql.includes('FROM audit_jobs') && normalizedSql.includes('WHERE user_id = $1 AND request_id = $2')) {
        const [userId, requestId] = params;
        for (const j of auditJobs.values()) if (j.user_id === userId && j.request_id === requestId) return { rows: [{ ...j }] };
        return { rows: [] };
      }

      if (normalizedSql.includes('FROM audit_jobs aj') && normalizedSql.includes('WHERE aj.id = $1 AND aj.user_id = $2')) {
        const [jobId, userId] = params;
        const j = auditJobs.get(jobId);
        if (!j || j.user_id !== userId) return { rows: [] };
        const ar = Array.from(auditReports.values()).find((r) => r.audit_job_id === j.id);
        return { rows: [{ ...j, audit_report_id: ar?.id || null }] };
      }

      if (normalizedSql.startsWith('INSERT INTO audit_jobs')) {
        const [userId, questionRevisionId, requestId, triggerType, status] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const job = { id, user_id: userId, question_revision_id: questionRevisionId, request_id: requestId, trigger_type: triggerType, status, attempt_count: 1, error_code: null, lease_expires_at: new Date(Date.now() + 120000).toISOString(), created_at: now, started_at: now, completed_at: null };
        auditJobs.set(id, job);
        return { rows: [{ ...job }] };
      }

      if (normalizedSql.startsWith('UPDATE audit_jobs') && normalizedSql.includes("status = 'completed'")) {
        const [jobId] = params;
        const j = auditJobs.get(jobId);
        if (!j) return { rows: [] };
        j.status = 'completed'; j.error_code = null; j.lease_expires_at = null; j.completed_at = new Date().toISOString();
        return { rows: [{ ...j }] };
      }

      if (normalizedSql.startsWith('UPDATE audit_jobs') && normalizedSql.includes("status = 'failed'")) {
        const [jobId, errorCode] = params;
        const j = auditJobs.get(jobId);
        if (!j) return { rows: [] };
        j.status = 'failed'; j.error_code = errorCode; j.lease_expires_at = null; j.completed_at = new Date().toISOString();
        return { rows: [{ ...j }] };
      }

      if (normalizedSql.includes('FROM audit_jobs') && normalizedSql.includes('created_at >= CURRENT_DATE')) {
        const [userId] = params;
        return { rows: [{ count: Array.from(auditJobs.values()).filter((j) => j.user_id === userId).length }] };
      }

      if (normalizedSql.includes('AS active_count') && normalizedSql.includes('audit_jobs')) {
        const [userId] = params;
        return { rows: [{ active_count: Array.from(auditJobs.values()).filter((j) => j.user_id === userId && j.status === 'processing').length }] };
      }

      if (normalizedSql.startsWith('INSERT INTO audit_reports')) {
        const [auditJobId, questionRevisionId, overallScore, qualityOutcome, dimensionScoresStr, answerAssessmentStr, summary, uncertaintiesStr, suggestedDifficulty, suggestedBloomLevel, rubricVersion, scoringPolicyVersion, criticModel, promptVersion, inputTokens, outputTokens, latencyMs] = params;
        const id = crypto.randomUUID();
        const report = { id, audit_job_id: auditJobId, question_revision_id: questionRevisionId, overall_score: overallScore, quality_outcome: qualityOutcome, dimension_scores: JSON.parse(dimensionScoresStr), answer_assessment: answerAssessmentStr ? JSON.parse(answerAssessmentStr) : null, summary, uncertainties: JSON.parse(uncertaintiesStr), suggested_difficulty: suggestedDifficulty, suggested_bloom_level: suggestedBloomLevel, rubric_version: rubricVersion, scoring_policy_version: scoringPolicyVersion, critic_model: criticModel, prompt_version: promptVersion, input_tokens: inputTokens, output_tokens: outputTokens, latency_ms: latencyMs, created_at: new Date().toISOString() };
        auditReports.set(id, report);
        return { rows: [{ ...report }] };
      }

      if (normalizedSql.includes('FROM audit_reports ar') && normalizedSql.includes('WHERE ar.id = $1 AND gb.user_id = $2')) {
        const [auditId, userId] = params;
        const ar = auditReports.get(auditId);
        if (!ar) return { rows: [] };
        const rev = revisions.get(ar.question_revision_id);
        const q = rev ? questions.get(rev.question_id) : null;
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(b.id);
        return { rows: [{ ...ar, question_id: q.id, revision_number: rev.revision_number, revision_origin: rev.revision_origin, content_snapshot: rev.content_snapshot, batch_id: b.id, assessment_title: b.assessment_title, document_title: snap?.document_title || null, document_version: snap?.document_version || 1 }] };
      }

      if (normalizedSql.includes('FROM audit_reports ar') && normalizedSql.includes('qr.question_id = $1 AND gb.user_id = $2')) {
        const [qId, userId, revIdParam] = params;
        const q = questions.get(qId);
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        const matchingRevs = new Set(Array.from(revisions.values()).filter((r) => r.question_id === qId).map((r) => r.id));
        const list = Array.from(auditReports.values()).filter((ar) => {
          if (!matchingRevs.has(ar.question_revision_id)) return false;
          if (sql.includes('ar.question_revision_id = $3') && ar.question_revision_id !== revIdParam) return false;
          return true;
        });
        if (normalizedSql.includes('SELECT COUNT(*)::int AS total')) return { rows: [{ total: list.length }] };
        return { rows: list.sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at)).map((ar) => ({ ...ar, revision_number: revisions.get(ar.question_revision_id)?.revision_number, revision_origin: revisions.get(ar.question_revision_id)?.revision_origin })) };
      }

      if (normalizedSql.startsWith('INSERT INTO audit_issues')) {
        const [auditReportId, category, severity, affectedField, description, suggestedFix, sourceEvidenceStr] = params;
        const issue = { id: crypto.randomUUID(), audit_report_id: auditReportId, category, severity, affected_field: affectedField, description, suggested_fix: suggestedFix, source_evidence: JSON.parse(sourceEvidenceStr), created_at: new Date().toISOString() };
        auditIssues.push(issue);
        return { rows: [issue] };
      }

      if (normalizedSql.includes('FROM audit_issues') && normalizedSql.includes('WHERE audit_report_id = $1')) {
        const [auditReportId] = params;
        return { rows: auditIssues.filter((i) => i.audit_report_id === auditReportId) };
      }

      if (normalizedSql.includes('FROM regeneration_attempts') && normalizedSql.includes('WHERE user_id = $1 AND request_id = $2')) {
        const [userId, requestId] = params;
        for (const r of regenerations.values()) if (r.user_id === userId && r.request_id === requestId) return { rows: [{ ...r }] };
        return { rows: [] };
      }

      if (normalizedSql.includes('FROM regeneration_attempts') && normalizedSql.includes('WHERE id = $1 AND user_id = $2')) {
        const [id, userId] = params;
        const r = regenerations.get(id);
        return r && r.user_id === userId ? { rows: [{ ...r }] } : { rows: [] };
      }

      if (normalizedSql.includes('FROM regeneration_attempts') && normalizedSql.includes('WHERE question_id = $1')) {
        const [qId] = params;
        return { rows: [{ count: Array.from(regenerations.values()).filter((r) => r.question_id === qId && ['processing', 'completed'].includes(r.status)).length }] };
      }

      if (normalizedSql.includes('FROM regeneration_attempts') && normalizedSql.includes('WHERE user_id = $1 AND created_at >= CURRENT_DATE')) {
        const [userId] = params;
        return { rows: [{ count: Array.from(regenerations.values()).filter((r) => r.user_id === userId).length }] };
      }

      if (normalizedSql.startsWith('INSERT INTO regeneration_attempts')) {
        const [userId, questionId, sourceRevisionId, sourceAuditReportId, requestId, modelName, promptVersion] = params;
        const id = crypto.randomUUID();
        const attempt = { id, user_id: userId, question_id: questionId, source_revision_id: sourceRevisionId, source_audit_report_id: sourceAuditReportId, result_revision_id: null, request_id: requestId, status: 'processing', model_name: modelName, prompt_version: promptVersion, input_tokens: null, output_tokens: null, latency_ms: null, error_code: null, created_at: new Date().toISOString(), completed_at: null };
        regenerations.set(id, attempt);
        return { rows: [{ ...attempt }] };
      }

      if (normalizedSql.startsWith('UPDATE regeneration_attempts') && normalizedSql.includes("status = 'completed'")) {
        const [attemptId, resultRevisionId, inputTokens, outputTokens, latencyMs] = params;
        const r = regenerations.get(attemptId);
        if (!r) return { rows: [] };
        r.status = 'completed'; r.result_revision_id = resultRevisionId; r.input_tokens = inputTokens; r.output_tokens = outputTokens; r.latency_ms = latencyMs; r.completed_at = new Date().toISOString();
        return { rows: [{ ...r }] };
      }

      if (normalizedSql.startsWith('UPDATE regeneration_attempts') && normalizedSql.includes("status = 'failed'")) {
        const [attemptId, errorCode, inputTokens, outputTokens, latencyMs] = params;
        const r = regenerations.get(attemptId);
        if (!r) return { rows: [] };
        r.status = 'failed'; r.error_code = errorCode; r.input_tokens = inputTokens; r.output_tokens = outputTokens; r.latency_ms = latencyMs; r.completed_at = new Date().toISOString();
        return { rows: [{ ...r }] };
      }

      if (normalizedSql.startsWith('UPDATE questions') && normalizedSql.includes('question_type = $2')) {
        const [qId, questionType, questionText, difficulty, bloomLevel, topic, tags, questionDataStr, explanation, sourceEvidenceStr, activeRevisionId] = params;
        const q = questions.get(qId);
        if (!q) return { rows: [] };
        q.question_type = questionType;
        q.question_text = questionText;
        q.difficulty = difficulty;
        q.bloom_level = bloomLevel;
        q.topic = topic;
        q.tags = tags;
        q.question_data = JSON.parse(questionDataStr);
        q.explanation = explanation;
        q.source_evidence = JSON.parse(sourceEvidenceStr);
        q.active_revision_id = activeRevisionId;
        q.updated_at = new Date().toISOString();
        return { rows: [{ ...q }] };
      }

      if (normalizedSql.startsWith('INSERT INTO question_review_states') && normalizedSql.includes('FROM generation_batches')) {
        const [qId, batchId] = params;
        const b = batches.get(batchId);
        if (b && !reviewStates.has(qId)) {
          const now = new Date().toISOString();
          reviewStates.set(qId, {
            question_id: qId,
            user_id: b.user_id,
            review_status: 'pending_review',
            approved_revision_id: null,
            reviewed_by: null,
            reviewed_at: null,
            review_notes: null,
            rejection_reason: null,
            has_human_edits: false,
            active_review_seconds: 0,
            created_at: now,
            updated_at: now
          });
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('INSERT INTO question_review_states') && normalizedSql.includes("VALUES ($1, $2, 'pending_review')")) {
        const [qId, userId] = params;
        if (!reviewStates.has(qId)) {
          const now = new Date().toISOString();
          reviewStates.set(qId, {
            question_id: qId,
            user_id: userId,
            review_status: 'pending_review',
            approved_revision_id: null,
            reviewed_by: null,
            reviewed_at: null,
            review_notes: null,
            rejection_reason: null,
            has_human_edits: false,
            active_review_seconds: 0,
            created_at: now,
            updated_at: now
          });
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('INSERT INTO question_review_states') && normalizedSql.includes('DO UPDATE SET')) {
        const [questionId, userId, reviewStatus, approvedRevisionId, reviewedBy, reviewedAt, reviewNotes, rejectionReason, hasHumanEdits] = params;
        const existing = reviewStates.get(questionId);
        const now = new Date().toISOString();
        const next = {
          question_id: questionId,
          user_id: userId,
          review_status: reviewStatus,
          approved_revision_id: approvedRevisionId,
          reviewed_by: reviewedBy,
          reviewed_at: reviewedAt,
          review_notes: reviewNotes !== null ? reviewNotes : existing?.review_notes || null,
          rejection_reason: rejectionReason,
          has_human_edits: Boolean(existing?.has_human_edits || hasHumanEdits),
          active_review_seconds: existing?.active_review_seconds || 0,
          created_at: existing?.created_at || now,
          updated_at: now
        };
        reviewStates.set(questionId, next);
        return { rows: [{ ...next }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('LEFT JOIN question_review_states qrs') && normalizedSql.includes('WHERE q.id = $1 AND gb.user_id = $2')) {
        const [qId, userId] = params;
        const q = questions.get(qId);
        if (!q) return { rows: [] };
        const b = batches.get(q.batch_id);
        if (!b || b.user_id !== userId) return { rows: [] };
        const st = reviewStates.get(qId) || {};
        return { rows: [{ ...st, question_id: qId, active_revision_id: q.active_revision_id, batch_id: q.batch_id, owner_id: b.user_id }] };
      }

      if (normalizedSql.includes('COALESCE(qrs.review_status') && normalizedSql.includes('AS pending_review')) {
        const [userId] = params;
        const userQs = Array.from(questions.values()).filter((q) => batches.get(q.batch_id)?.user_id === userId);
        const counts = { total_questions: userQs.length, pending_review: 0, in_review: 0, approved: 0, rejected: 0, changes_requested: 0, edited_by_human: 0, total_review_seconds: 0 };
        for (const q of userQs) {
          const st = reviewStates.get(q.id);
          const status = st?.review_status || 'pending_review';
          if (counts[status] !== undefined) counts[status]++;
          if (st?.has_human_edits) counts.edited_by_human++;
          counts.total_review_seconds += st?.active_review_seconds || 0;
        }
        return { rows: [counts] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('LEFT JOIN question_review_states qrs') && !normalizedSql.includes('WHERE q.id = $1')) {
        const userId = params[0];
        let list = Array.from(questions.values()).filter((q) => batches.get(q.batch_id)?.user_id === userId);
        list = list.map((q) => {
          const b = batches.get(q.batch_id);
          const snap = snapshots.get(b.id);
          const st = reviewStates.get(q.id);
          const ar = Array.from(auditReports.values()).filter((r) => r.question_revision_id === q.active_revision_id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
          const aj = Array.from(auditJobs.values()).filter((j) => j.question_revision_id === q.active_revision_id).sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))[0];
          const issuesForAr = ar ? auditIssues.filter((i) => i.audit_report_id === ar.id) : [];
          return {
            ...q,
            assessment_title: b.assessment_title,
            document_title: snap?.document_title || '',
            review_status: st?.review_status || 'pending_review',
            approved_revision_id: st?.approved_revision_id || null,
            reviewed_at: st?.reviewed_at || null,
            review_notes: st?.review_notes || null,
            rejection_reason: st?.rejection_reason || null,
            has_human_edits: st?.has_human_edits || false,
            active_review_seconds: st?.active_review_seconds || 0,
            latest_audit_report_id: ar?.id || null,
            latest_audit_score: ar?.overall_score ?? null,
            latest_quality_outcome: ar?.quality_outcome || null,
            latest_audit_job_status: aj?.status || 'pending',
            critical_issue_count: issuesForAr.filter((i) => i.severity === 'critical').length,
            major_issue_count: issuesForAr.filter((i) => i.severity === 'major').length,
            minor_issue_count: issuesForAr.filter((i) => i.severity === 'minor').length
          };
        });
        if (sql.includes("COALESCE(qrs.review_status, 'pending_review') = $")) {
          const statusFilter = params.find((p) => ['pending_review', 'in_review', 'approved', 'rejected', 'changes_requested'].includes(p));
          if (statusFilter) list = list.filter((item) => item.review_status === statusFilter);
        }
        if (normalizedSql.includes('SELECT COUNT(*)::int AS total')) {
          return { rows: [{ total: list.length }] };
        }
        return { rows: list };
      }

      if (normalizedSql.startsWith('INSERT INTO review_decisions')) {
        const [questionId, revisionId, userId, previousStatus, newStatus, decisionAction, reason, notes, overrideNonCritical] = params;
        const dec = { id: crypto.randomUUID(), question_id: questionId, revision_id: revisionId, user_id: userId, previous_status: previousStatus, new_status: newStatus, decision_action: decisionAction, reason, notes, override_non_critical: Boolean(overrideNonCritical), created_at: new Date().toISOString() };
        reviewDecisions.push(dec);
        return { rows: [dec] };
      }

      if (normalizedSql.includes('FROM review_decisions rd')) {
        const [qId, userId] = params;
        const q = questions.get(qId);
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        return {
          rows: reviewDecisions
            .filter((d) => d.question_id === qId)
            .sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))
            .map((d) => ({ ...d, reviewer_name: users.get(d.user_id)?.full_name || 'Reviewer', revision_number: revisions.get(d.revision_id)?.revision_number || 1 }))
        };
      }

      if (normalizedSql.includes('FROM review_drafts rd') && normalizedSql.includes('WHERE rd.question_id = $1 AND rd.user_id = $2')) {
        const [qId, userId] = params;
        const d = reviewDrafts.get(`${qId}:${userId}`);
        return { rows: d ? [{ ...d }] : [] };
      }

      if (normalizedSql.startsWith('INSERT INTO review_drafts')) {
        const [qId, userId, baseRevisionId, draftSnapshotStr, editReason] = params;
        const now = new Date().toISOString();
        const d = { id: crypto.randomUUID(), question_id: qId, user_id: userId, base_revision_id: baseRevisionId, draft_snapshot: JSON.parse(draftSnapshotStr), edit_reason: editReason, version: 1, created_at: now, updated_at: now };
        reviewDrafts.set(`${qId}:${userId}`, d);
        return { rows: [{ ...d }] };
      }

      if (normalizedSql.startsWith('UPDATE review_drafts')) {
        const [qId, userId, baseRevisionId, draftSnapshotStr, editReason, expectedVersion] = params;
        const d = reviewDrafts.get(`${qId}:${userId}`);
        if (!d || d.version !== expectedVersion) return { rows: [] };
        d.base_revision_id = baseRevisionId;
        d.draft_snapshot = JSON.parse(draftSnapshotStr);
        d.edit_reason = editReason;
        d.version += 1;
        d.updated_at = new Date().toISOString();
        return { rows: [{ ...d }] };
      }

      if (normalizedSql.startsWith('DELETE FROM review_drafts')) {
        const [qId, userId] = params;
        const key = `${qId}:${userId}`;
        const existing = reviewDrafts.get(key);
        reviewDrafts.delete(key);
        return { rows: existing ? [{ id: existing.id }] : [] };
      }

      if (normalizedSql.includes('FROM audit_issue_dispositions aid')) {
        const [qId, revId, userId] = params;
        const q = questions.get(qId);
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        return { rows: Array.from(issueDispositions.values()).filter((d) => d.question_id === qId && d.revision_id === revId) };
      }

      if (normalizedSql.includes('FROM audit_issues ai') && normalizedSql.includes('WHERE ai.id = $1 AND gb.user_id = $2')) {
        const [issueId, userId] = params;
        const issue = auditIssues.find((i) => i.id === issueId);
        if (!issue) return { rows: [] };
        const ar = auditReports.get(issue.audit_report_id);
        const rev = ar ? revisions.get(ar.question_revision_id) : null;
        const q = rev ? questions.get(rev.question_id) : null;
        const b = q ? batches.get(q.batch_id) : null;
        if (!b || b.user_id !== userId) return { rows: [] };
        return { rows: [{ ...issue, question_id: q.id, question_revision_id: rev.id }] };
      }

      if (normalizedSql.startsWith('INSERT INTO audit_issue_dispositions')) {
        const [auditIssueId, questionId, revisionId, userId, disposition, reason] = params;
        const key = `${auditIssueId}:${userId}`;
        const rec = { id: issueDispositions.get(key)?.id || crypto.randomUUID(), audit_issue_id: auditIssueId, question_id: questionId, revision_id: revisionId, user_id: userId, disposition, reason, updated_at: new Date().toISOString() };
        issueDispositions.set(key, rec);
        return { rows: [{ ...rec }] };
      }

      if (normalizedSql.startsWith('INSERT INTO review_sessions')) {
        const [questionId, userId] = params;
        const now = new Date().toISOString();
        const s = { id: crypto.randomUUID(), question_id: questionId, user_id: userId, started_at: now, last_heartbeat_at: now, ended_at: null, active_seconds: 0, status: 'active' };
        reviewSessions.set(s.id, s);
        return { rows: [{ ...s }] };
      }

      if (normalizedSql.includes('FROM review_sessions') && normalizedSql.includes('WHERE id = $1 AND user_id = $2')) {
        const [sessionId, userId] = params;
        const s = reviewSessions.get(sessionId);
        return { rows: s && s.user_id === userId ? [{ ...s }] : [] };
      }

      if (normalizedSql.startsWith('UPDATE review_sessions') && normalizedSql.includes('active_seconds = active_seconds + $3')) {
        const [sessionId, userId, increment] = params;
        const s = reviewSessions.get(sessionId);
        if (!s || s.user_id !== userId || s.status !== 'active') return { rows: [] };
        s.last_heartbeat_at = new Date().toISOString();
        s.active_seconds += increment;
        return { rows: [{ ...s }] };
      }

      if (normalizedSql.startsWith('UPDATE question_review_states') && normalizedSql.includes('active_review_seconds = active_review_seconds + $2')) {
        const [qId, increment] = params;
        const st = reviewStates.get(qId);
        if (st) st.active_review_seconds += increment;
        return { rows: [] };
      }

      if (normalizedSql.startsWith('UPDATE review_sessions') && normalizedSql.includes("status = 'ended'")) {
        const [sessionId, userId] = params;
        const s = reviewSessions.get(sessionId);
        if (!s || s.user_id !== userId || s.status !== 'active') return { rows: [] };
        s.status = 'ended';
        s.ended_at = new Date().toISOString();
        return { rows: [{ ...s }] };
      }

      if (normalizedSql.startsWith('INSERT INTO assessments')) {
        const [userId, title, description, subject, targetAudience, instructions] = params;
        const now = new Date().toISOString();
        const a = { id: crypto.randomUUID(), user_id: userId, title, description, subject, target_audience: targetAudience, instructions, status: 'draft', latest_published_version: 0, created_at: now, updated_at: now };
        assessments.set(a.id, a);
        return { rows: [{ ...a }] };
      }

      if (normalizedSql.includes('FROM assessments a') && normalizedSql.includes('GROUP BY a.id')) {
        const [userId] = params;
        return {
          rows: Array.from(assessments.values())
            .filter((a) => a.user_id === userId)
            .sort((a, b2) => new Date(b2.updated_at) - new Date(a.updated_at))
            .map((a) => {
              const itemsForA = assessmentItems.filter((i) => i.assessment_id === a.id);
              const totalMarks = itemsForA.reduce((s, i) => s + Number(i.marks || 0), 0);
              return { ...a, item_count: itemsForA.length, total_marks: totalMarks };
            })
        };
      }

      if (normalizedSql.includes('FROM assessments a') && normalizedSql.includes('WHERE a.id = $1 AND a.user_id = $2')) {
        const [id, userId] = params;
        const a = assessments.get(id);
        return { rows: a && a.user_id === userId ? [{ ...a }] : [] };
      }

      if (normalizedSql.startsWith('UPDATE assessments') && normalizedSql.includes('WHERE id = $1 AND user_id = $2')) {
        const [id, userId] = params;
        const a = assessments.get(id);
        if (!a || a.user_id !== userId) return { rows: [] };
        let idx = 2;
        if (sql.includes('title =')) a.title = params[idx++];
        if (sql.includes('description =')) a.description = params[idx++];
        if (sql.includes('subject =')) a.subject = params[idx++];
        if (sql.includes('target_audience =')) a.target_audience = params[idx++];
        if (sql.includes('instructions =')) a.instructions = params[idx++];
        if (sql.includes('status =')) a.status = params[idx++];
        a.updated_at = new Date().toISOString();
        return { rows: [{ ...a }] };
      }

      if (normalizedSql.startsWith('UPDATE assessments') && normalizedSql.includes('latest_published_version = $2')) {
        const [id, verNum] = params;
        const a = assessments.get(id);
        if (a) {
          a.status = 'published';
          a.latest_published_version = verNum;
          a.updated_at = new Date().toISOString();
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('UPDATE assessments SET updated_at = NOW()')) {
        const [id] = params;
        const a = assessments.get(id);
        if (a) a.updated_at = new Date().toISOString();
        return { rows: [] };
      }

      if (normalizedSql.startsWith('DELETE FROM assessments')) {
        const [id, userId] = params;
        const a = assessments.get(id);
        if (!a || a.user_id !== userId) return { rows: [] };
        assessments.delete(id);
        return { rows: [{ id }] };
      }

      if (normalizedSql.startsWith('DELETE FROM assessment_items')) {
        const [assessmentId] = params;
        for (let i = assessmentItems.length - 1; i >= 0; i--) {
          if (assessmentItems[i].assessment_id === assessmentId) assessmentItems.splice(i, 1);
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('INSERT INTO assessment_items')) {
        const [assessmentId, questionId, position, marks] = params;
        const item = { id: crypto.randomUUID(), assessment_id: assessmentId, question_id: questionId, position, marks, created_at: new Date().toISOString() };
        assessmentItems.push(item);
        return { rows: [item] };
      }

      if (normalizedSql.includes('FROM assessment_items ai')) {
        const [assessmentId] = params;
        return {
          rows: assessmentItems
            .filter((i) => i.assessment_id === assessmentId)
            .sort((a, b2) => a.position - b2.position)
            .map((i) => {
              const q = questions.get(i.question_id);
              const st = reviewStates.get(i.question_id);
              return {
                ...i,
                question_type: q?.question_type,
                question_text: q?.question_text,
                difficulty: q?.difficulty,
                bloom_level: q?.bloom_level,
                topic: q?.topic,
                tags: q?.tags,
                question_data: q?.question_data,
                explanation: q?.explanation,
                source_evidence: q?.source_evidence,
                active_revision_id: q?.active_revision_id,
                review_status: st?.review_status || 'pending_review',
                approved_revision_id: st?.approved_revision_id || null
              };
            })
        };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('ANY($2::uuid[])')) {
        const [userId, qIds] = params;
        return {
          rows: Array.from(questions.values())
            .filter((q) => qIds.includes(q.id) && batches.get(q.batch_id)?.user_id === userId)
            .map((q) => {
              const st = reviewStates.get(q.id);
              const revId = st?.approved_revision_id || q.active_revision_id;
              const rev = revisions.get(revId);
              return {
                id: q.id,
                active_revision_id: q.active_revision_id,
                review_status: st?.review_status || 'pending_review',
                approved_revision_id: st?.approved_revision_id || null,
                content_snapshot: rev?.content_snapshot || null
              };
            })
        };
      }

      if (normalizedSql.includes('MAX(version_number)') && normalizedSql.includes('FROM assessment_versions')) {
        const [assessmentId] = params;
        const maxV = Array.from(assessmentVersions.values())
          .filter((v) => v.assessment_id === assessmentId)
          .reduce((m, v) => Math.max(m, v.version_number), 0);
        return { rows: [{ next_version: maxV + 1 }] };
      }

      if (normalizedSql.startsWith('INSERT INTO assessment_versions')) {
        const [assessmentId, userId, versionNumber, title, description, subject, targetAudience, instructions, questionCount, totalMarks, compositionSummaryStr] = params;
        const v = {
          id: crypto.randomUUID(),
          assessment_id: assessmentId,
          user_id: userId,
          version_number: versionNumber,
          title,
          description,
          subject,
          target_audience: targetAudience,
          instructions,
          question_count: questionCount,
          total_marks: totalMarks,
          composition_summary: JSON.parse(compositionSummaryStr),
          published_at: new Date().toISOString()
        };
        assessmentVersions.set(v.id, v);
        return { rows: [{ ...v }] };
      }

      if (normalizedSql.startsWith('INSERT INTO assessment_version_items')) {
        const [versionId, questionId, questionRevisionId, position, marks, snapshotStr] = params;
        assessmentVersionItems.push({
          id: crypto.randomUUID(),
          assessment_version_id: versionId,
          question_id: questionId,
          question_revision_id: questionRevisionId,
          position,
          marks,
          question_snapshot: JSON.parse(snapshotStr)
        });
        return { rows: [] };
      }

      if (normalizedSql.includes('FROM assessment_versions') && normalizedSql.includes('WHERE assessment_id = $1 AND user_id = $2')) {
        const [assessmentId, userId] = params;
        return {
          rows: Array.from(assessmentVersions.values())
            .filter((v) => v.assessment_id === assessmentId && v.user_id === userId)
            .sort((a, b2) => b2.version_number - a.version_number)
        };
      }

      if (normalizedSql.includes('FROM assessment_versions') && normalizedSql.includes('WHERE id = $1 AND user_id = $2')) {
        const [versionId, userId] = params;
        const v = assessmentVersions.get(versionId);
        return { rows: v && v.user_id === userId ? [{ ...v }] : [] };
      }

      if (normalizedSql.includes('FROM assessment_version_items') && normalizedSql.includes('WHERE assessment_version_id = $1')) {
        const [versionId] = params;
        return {
          rows: assessmentVersionItems
            .filter((i) => i.assessment_version_id === versionId)
            .sort((a, b2) => a.position - b2.position)
        };
      }

      if (normalizedSql.startsWith('INSERT INTO assessment_exports')) {
        const [versionId, userId, exportFormat, exportVariant, fileName, mimeType] = params;
        const exp = {
          id: crypto.randomUUID(),
          assessment_version_id: versionId,
          user_id: userId,
          export_format: exportFormat,
          export_variant: exportVariant,
          file_name: fileName,
          mime_type: mimeType,
          file_size_bytes: 0,
          status: 'pending',
          error_message: null,
          created_at: new Date().toISOString(),
          completed_at: null
        };
        assessmentExports.set(exp.id, exp);
        return { rows: [{ ...exp }] };
      }

      if (normalizedSql.startsWith('UPDATE assessment_exports') && normalizedSql.includes("status = 'completed'")) {
        const [exportId, fileSizeBytes] = params;
        const exp = assessmentExports.get(exportId);
        if (!exp) return { rows: [] };
        exp.status = 'completed';
        exp.file_size_bytes = fileSizeBytes;
        exp.completed_at = new Date().toISOString();
        return { rows: [{ ...exp }] };
      }

      if (normalizedSql.startsWith('UPDATE assessment_exports') && normalizedSql.includes("status = 'failed'")) {
        const [exportId, errorMessage] = params;
        const exp = assessmentExports.get(exportId);
        if (!exp) return { rows: [] };
        exp.status = 'failed';
        exp.error_message = errorMessage;
        exp.completed_at = new Date().toISOString();
        return { rows: [{ ...exp }] };
      }

      if (normalizedSql.includes('FROM assessment_exports') && normalizedSql.includes('INTERVAL')) {
        const [userId] = params;
        return { rows: [{ count: Array.from(assessmentExports.values()).filter((e) => e.user_id === userId).length }] };
      }

      if (normalizedSql.includes('FROM assessment_exports ae')) {
        const userId = params[0];
        let list = Array.from(assessmentExports.values()).filter((e) => e.user_id === userId);
        if (normalizedSql.includes('SELECT COUNT(*)::int AS total')) {
          return { rows: [{ total: list.length }] };
        }
        return {
          rows: list
            .sort((a, b2) => new Date(b2.created_at) - new Date(a.created_at))
            .map((e) => {
              const v = assessmentVersions.get(e.assessment_version_id);
              return { ...e, assessment_title: v?.title || '', version_number: v?.version_number || 1, assessment_id: v?.assessment_id };
            })
        };
      }

      if (normalizedSql.includes('FROM assessments WHERE user_id = $1')) {
        const [userId] = params;
        const userAssessments = Array.from(assessments.values()).filter((a) => a.user_id === userId);
        const userVersions = Array.from(assessmentVersions.values()).filter((v) => v.user_id === userId);
        const userExports = Array.from(assessmentExports.values()).filter((e) => e.user_id === userId && e.status === 'completed');
        return {
          rows: [{
            total_assessments: userAssessments.length,
            published_assessments: userAssessments.filter((a) => a.status === 'published').length,
            published_versions: userVersions.length,
            completed_exports: userExports.length
          }]
        };
      }

      return { rows: [] };
    },
    async connect() {
      return { query: mockPool.query, release: () => {} };
    },
    async end() {}
  };

  setPool(mockPool);

  return { users, profiles, documents, activities, batches, snapshots, questions, attempts, dailyUsage, revisions, auditJobs, auditReports, auditIssues, regenerations, reviewStates, reviewDecisions, reviewDrafts, issueDispositions, reviewSessions, assessments, assessmentItems, assessmentVersions, assessmentVersionItems, assessmentExports };
}
