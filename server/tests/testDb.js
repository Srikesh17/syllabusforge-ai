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
        const [questionId, revisionNumber, parentRevisionId, revisionOrigin, contentSnapshotStr, contentHash] = params;
        const id = crypto.randomUUID();
        const rev = { id, question_id: questionId, revision_number: revisionNumber, parent_revision_id: parentRevisionId, revision_origin: revisionOrigin, content_snapshot: JSON.parse(contentSnapshotStr), content_hash: contentHash, created_at: new Date().toISOString() };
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

      return { rows: [] };
    },
    async connect() {
      return { query: mockPool.query, release: () => {} };
    },
    async end() {}
  };

  setPool(mockPool);

  return { users, profiles, documents, activities, batches, snapshots, questions, attempts, dailyUsage, revisions, auditJobs, auditReports, auditIssues, regenerations };
}
