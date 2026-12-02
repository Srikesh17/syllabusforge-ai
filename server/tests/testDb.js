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

  const mockPool = {
    async query(sql, params = []) {
      const normalizedSql = sql.trim();

      if (normalizedSql.startsWith('INSERT INTO users')) {
        const [fullName, email, passwordHash] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const user = {
          id,
          full_name: fullName,
          email: email.toLowerCase(),
          password_hash: passwordHash,
          role: 'educator',
          created_at: now,
          updated_at: now
        };
        users.set(id, user);
        return { rows: [{ id, full_name: fullName, email: user.email, role: 'educator', created_at: now, updated_at: now }] };
      }

      if (normalizedSql.startsWith('SELECT id, full_name, email, password_hash, role')) {
        const [email] = params;
        for (const u of users.values()) {
          if (u.email.toLowerCase() === email.toLowerCase()) {
            return { rows: [{ ...u }] };
          }
        }
        return { rows: [] };
      }

      if (normalizedSql.startsWith('SELECT id, full_name, email, role')) {
        const [id] = params;
        const u = users.get(id);
        if (u) {
          return { rows: [{ id: u.id, full_name: u.full_name, email: u.email, role: u.role, created_at: u.created_at, updated_at: u.updated_at }] };
        }
        return { rows: [] };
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
        const profile = {
          user_id: userId,
          organization: organization || '',
          designation: designation || '',
          specialization: specialization || '',
          bio: bio || '',
          avatar_url: null,
          timezone: timezone || 'UTC',
          updated_at: now
        };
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
        const doc = {
          id,
          user_id: userId,
          title,
          subject: subject || '',
          topic: topic || '',
          content: content || '',
          learning_objectives: learningObjectives || '',
          tags: tags || [],
          status: status || 'draft',
          version: 1,
          created_at: now,
          updated_at: now
        };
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
        return {
          rows: userDocs.map((d) => ({
            ...d,
            content_preview: d.content.slice(0, 250),
            content_length: d.content.length
          }))
        };
      }

      if (normalizedSql.startsWith('UPDATE documents')) {
        const id = params[0];
        const userId = params[1];
        const expectedVersion = params[2];
        const doc = documents.get(id);

        if (!doc || doc.user_id !== userId || doc.version !== expectedVersion) {
          return { rows: [] };
        }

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
        const id = activities.length + 1;
        const now = new Date().toISOString();
        const act = {
          id,
          user_id: userId,
          event_type: eventType,
          entity_type: entityType,
          entity_id: entityId,
          metadata: JSON.parse(metadataStr || '{}'),
          created_at: now
        };
        activities.push(act);
        return { rows: [act] };
      }

      if (normalizedSql.startsWith('SELECT id, user_id, event_type, entity_type')) {
        const [userId, limit] = params;
        const userActs = activities
          .filter((a) => a.user_id === userId)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, limit);
        return { rows: userActs };
      }

      if (normalizedSql.includes("COUNT(CASE WHEN status = 'draft'")) {
        const [userId] = params;
        const userDocs = Array.from(documents.values()).filter((d) => d.user_id === userId);
        return {
          rows: [{
            total_documents: userDocs.length,
            draft_documents: userDocs.filter((d) => d.status === 'draft').length,
            ready_documents: userDocs.filter((d) => d.status === 'ready').length,
            archived_documents: userDocs.filter((d) => d.status === 'archived').length
          }]
        };
      }

      if (normalizedSql.includes("COUNT(CASE WHEN status = 'completed'")) {
        const [userId] = params;
        const userBatches = Array.from(batches.values()).filter((b) => b.user_id === userId);
        return {
          rows: [{
            total_batches: userBatches.length,
            completed_batches: userBatches.filter((b) => b.status === 'completed').length
          }]
        };
      }

      if (normalizedSql.includes('COUNT(CASE WHEN q.question_type =')) {
        const [userId] = params;
        const userQs = Array.from(questions.values()).filter((q) => {
          const b = batches.get(q.batch_id);
          return b && b.user_id === userId;
        });
        return {
          rows: [{
            total_questions: userQs.length,
            mcq_count: userQs.filter((q) => q.question_type === 'mcq').length,
            debugging_count: userQs.filter((q) => q.question_type === 'debugging').length,
            easy_count: userQs.filter((q) => q.difficulty === 'easy').length,
            medium_count: userQs.filter((q) => q.difficulty === 'medium').length,
            hard_count: userQs.filter((q) => q.difficulty === 'hard').length
          }]
        };
      }

      if (normalizedSql.includes('SUBSTRING(content FROM 1 FOR 150) as content_preview')) {
        const [userId, limit] = params;
        const userDocs = Array.from(documents.values())
          .filter((d) => d.user_id === userId && d.status !== 'archived')
          .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
          .slice(0, limit)
          .map((d) => ({ ...d, content_preview: d.content.slice(0, 150) }));
        return { rows: userDocs };
      }

      if (normalizedSql.includes('FROM generation_batches') && normalizedSql.includes('WHERE user_id = $1 AND request_id = $2')) {
        const [userId, requestId] = params;
        for (const b of batches.values()) {
          if (b.user_id === userId && b.request_id === requestId) {
            return { rows: [{ ...b }] };
          }
        }
        return { rows: [] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('WHERE gb.id = $1 AND gb.user_id = $2')) {
        const [batchId, userId] = params;
        const b = batches.get(batchId);
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(batchId);
        return { rows: [{ ...b, document_title: snap?.document_title || null }] };
      }

      if (normalizedSql.startsWith('INSERT INTO generation_batches')) {
        const [
          userId,
          documentId,
          requestId,
          assessmentTitle,
          documentVersion,
          sourceContentHash,
          configurationStr,
          requestedCount,
          modelName,
          promptVersion
        ] = params;
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const batch = {
          id,
          user_id: userId,
          document_id: documentId,
          request_id: requestId,
          assessment_title: assessmentTitle,
          document_version: documentVersion,
          source_content_hash: sourceContentHash,
          configuration: JSON.parse(configurationStr),
          status: 'processing',
          requested_count: requestedCount,
          generated_count: 0,
          model_name: modelName,
          prompt_version: promptVersion,
          input_tokens: null,
          output_tokens: null,
          latency_ms: null,
          error_code: null,
          created_at: now,
          started_at: now,
          completed_at: null
        };
        batches.set(id, batch);
        return { rows: [{ ...batch }] };
      }

      if (normalizedSql.startsWith('UPDATE generation_batches') && normalizedSql.includes("status = 'completed'")) {
        const [batchId, generatedCount, inputTokens, outputTokens, latencyMs] = params;
        const b = batches.get(batchId);
        if (!b || !['pending', 'processing'].includes(b.status)) return { rows: [] };
        b.status = 'completed';
        b.generated_count = generatedCount;
        b.input_tokens = inputTokens;
        b.output_tokens = outputTokens;
        b.latency_ms = latencyMs;
        b.error_code = null;
        b.completed_at = new Date().toISOString();
        batches.set(batchId, b);
        return { rows: [{ ...b }] };
      }

      if (normalizedSql.startsWith('UPDATE generation_batches') && normalizedSql.includes('SET status = $2')) {
        const [batchId, status, errorCode, inputTokens, outputTokens, latencyMs] = params;
        const b = batches.get(batchId);
        if (!b) return { rows: [] };
        b.status = status;
        b.error_code = errorCode;
        b.input_tokens = inputTokens;
        b.output_tokens = outputTokens;
        b.latency_ms = latencyMs;
        b.completed_at = new Date().toISOString();
        batches.set(batchId, b);
        return { rows: [{ ...b }] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('SELECT COUNT(*)::int AS total')) {
        const userId = params[0];
        const list = Array.from(batches.values()).filter((b) => b.user_id === userId);
        return { rows: [{ total: list.length }] };
      }

      if (normalizedSql.includes('FROM generation_batches gb') && normalizedSql.includes('ORDER BY')) {
        const userId = params[0];
        const list = Array.from(batches.values())
          .filter((b) => b.user_id === userId)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .map((b) => ({ ...b, document_title: snapshots.get(b.id)?.document_title || null }));
        return { rows: list };
      }

      if (normalizedSql.includes('AS active_count') && normalizedSql.includes('generation_batches')) {
        const [userId] = params;
        const count = Array.from(batches.values()).filter((b) => b.user_id === userId && b.status === 'processing').length;
        return { rows: [{ active_count: count }] };
      }

      if (normalizedSql.startsWith('INSERT INTO ai_daily_usage')) {
        const [userId, dailyLimit] = params;
        const current = dailyUsage.get(userId) || { batches_count: 0, tokens_used: 0 };
        if (current.batches_count >= dailyLimit) {
          return { rows: [] };
        }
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
        const snap = {
          batch_id: batchId,
          document_title: documentTitle,
          document_version: documentVersion,
          source_content: sourceContent,
          source_sections: JSON.parse(sourceSectionsStr),
          source_content_hash: sourceContentHash,
          created_at: new Date().toISOString()
        };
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
        const q = {
          id,
          batch_id: batchId,
          question_type: questionType,
          question_text: questionText,
          difficulty,
          bloom_level: bloomLevel,
          topic,
          tags,
          question_data: JSON.parse(questionDataStr),
          explanation,
          source_evidence: JSON.parse(sourceEvidenceStr),
          status: 'generated',
          position,
          created_at: now,
          updated_at: now
        };
        questions.set(id, q);
        return { rows: [{ ...q }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('WHERE q.batch_id = $1 AND gb.user_id = $2')) {
        const [batchId, userId] = params;
        const b = batches.get(batchId);
        if (!b || b.user_id !== userId) return { rows: [] };
        const list = Array.from(questions.values())
          .filter((q) => q.batch_id === batchId)
          .sort((a, b2) => a.position - b2.position);
        return { rows: list };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('WHERE q.id = $1 AND gb.user_id = $2')) {
        const [questionId, userId] = params;
        const q = questions.get(questionId);
        if (!q) return { rows: [] };
        const b = batches.get(q.batch_id);
        if (!b || b.user_id !== userId) return { rows: [] };
        const snap = snapshots.get(b.id);
        return {
          rows: [{
            ...q,
            assessment_title: b.assessment_title,
            document_id: b.document_id,
            document_version: b.document_version,
            document_title: snap?.document_title || null,
            source_sections: snap?.source_sections || []
          }]
        };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('SELECT COUNT(*)::int AS total')) {
        const userId = params[0];
        const list = Array.from(questions.values()).filter((q) => {
          const b = batches.get(q.batch_id);
          return b && b.user_id === userId;
        });
        return { rows: [{ total: list.length }] };
      }

      if (normalizedSql.includes('FROM questions q') && normalizedSql.includes('ORDER BY')) {
        const userId = params[0];
        const list = Array.from(questions.values())
          .filter((q) => {
            const b = batches.get(q.batch_id);
            return b && b.user_id === userId;
          })
          .map((q) => {
            const b = batches.get(q.batch_id);
            const snap = snapshots.get(q.batch_id);
            return {
              ...q,
              assessment_title: b?.assessment_title || '',
              document_title: snap?.document_title || ''
            };
          });
        return { rows: list };
      }

      if (normalizedSql.startsWith('INSERT INTO generation_attempts')) {
        const [batchId, attemptNumber, modelName, promptVersion, status, errorCategory, inputTokens, outputTokens, latencyMs] = params;
        const attempt = {
          id: attempts.length + 1,
          batch_id: batchId,
          attempt_number: attemptNumber,
          model_name: modelName,
          prompt_version: promptVersion,
          status,
          error_category: errorCategory,
          input_tokens: inputTokens,
          output_tokens: outputTokens,
          latency_ms: latencyMs,
          created_at: new Date().toISOString()
        };
        attempts.push(attempt);
        return { rows: [attempt] };
      }

      return { rows: [] };
    },
    async connect() {
      return {
        query: mockPool.query,
        release: () => {}
      };
    },
    async end() {}
  };

  setPool(mockPool);

  return {
    users,
    profiles,
    documents,
    activities,
    batches,
    snapshots,
    questions,
    attempts,
    dailyUsage
  };
}
