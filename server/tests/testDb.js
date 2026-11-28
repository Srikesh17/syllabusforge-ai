import crypto from 'node:crypto';
import { setPool } from '../src/config/db.js';

export function setupTestDatabase() {
  const users = new Map();
  const profiles = new Map();
  const documents = new Map();
  const activities = [];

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
        const userDocs = Array.from(documents.values()).filter(d => {
          if (d.user_id !== userId) return false;
          if (sql.includes("status != 'archived'") && d.status === 'archived') return false;
          if (params.includes('draft') && d.status !== 'draft') return false;
          if (params.includes('ready') && d.status !== 'ready') return false;
          if (params.includes('archived') && d.status !== 'archived') return false;
          return true;
        });
        return { rows: [{ total: userDocs.length }] };
      }

      if (normalizedSql.includes('SUBSTRING(content FROM 1 FOR 250) as content_preview')) {
        const userId = params[0];
        const userDocs = Array.from(documents.values()).filter(d => {
          if (d.user_id !== userId) return false;
          if (sql.includes("status != 'archived'") && d.status === 'archived') return false;
          return true;
        });
        const rows = userDocs.map(d => ({
          ...d,
          content_preview: d.content.slice(0, 250),
          content_length: d.content.length
        }));
        return { rows };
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
          .filter(a => a.user_id === userId)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, limit);
        return { rows: userActs };
      }

      if (normalizedSql.includes('COUNT(CASE WHEN status = \'draft\'')) {
        const [userId] = params;
        const userDocs = Array.from(documents.values()).filter(d => d.user_id === userId);
        return {
          rows: [{
            total_documents: userDocs.length,
            draft_documents: userDocs.filter(d => d.status === 'draft').length,
            ready_documents: userDocs.filter(d => d.status === 'ready').length,
            archived_documents: userDocs.filter(d => d.status === 'archived').length
          }]
        };
      }

      if (normalizedSql.includes('SUBSTRING(content FROM 1 FOR 150) as content_preview')) {
        const [userId, limit] = params;
        const userDocs = Array.from(documents.values())
          .filter(d => d.user_id === userId && d.status !== 'archived')
          .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
          .slice(0, limit)
          .map(d => ({
            ...d,
            content_preview: d.content.slice(0, 150)
          }));
        return { rows: userDocs };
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
    activities
  };
}
