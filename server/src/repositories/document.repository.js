import { query } from '../config/db.js';

export async function createDocument({ userId, title, subject = '', topic = '', content = '', learningObjectives = '', tags = [], status = 'draft' }) {
  const sql = `
    INSERT INTO documents (user_id, title, subject, topic, content, learning_objectives, tags, status, version)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1)
    RETURNING id, user_id, title, subject, topic, content, learning_objectives, tags, status, version, created_at, updated_at;
  `;
  const result = await query(sql, [userId, title, subject, topic, content, learningObjectives, tags, status]);
  return result.rows[0];
}

export async function findDocumentById(id) {
  const sql = `
    SELECT id, user_id, title, subject, topic, content, learning_objectives, tags, status, version, created_at, updated_at
    FROM documents
    WHERE id = $1;
  `;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

export async function listDocuments({ userId, search, subject, topic, status, tag, page = 1, limit = 12, sort = 'updated_desc' }) {
  const conditions = ['user_id = $1'];
  const values = [userId];
  let idx = 2;

  if (status && status !== 'all') {
    conditions.push(`status = $${idx}`);
    values.push(status);
    idx++;
  } else if (!status || status === 'all') {
    conditions.push(`status != 'archived'`);
  }

  if (search) {
    conditions.push(`(title ILIKE $${idx} OR subject ILIKE $${idx} OR topic ILIKE $${idx} OR content ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  if (subject) {
    conditions.push(`subject ILIKE $${idx}`);
    values.push(`%${subject}%`);
    idx++;
  }

  if (topic) {
    conditions.push(`topic ILIKE $${idx}`);
    values.push(`%${topic}%`);
    idx++;
  }

  if (tag) {
    conditions.push(`$${idx} = ANY(tags)`);
    values.push(tag);
    idx++;
  }

  const whereClause = conditions.join(' AND ');

  const countSql = `SELECT COUNT(*)::int as total FROM documents WHERE ${whereClause};`;
  const countResult = await query(countSql, values);
  const total = countResult.rows[0]?.total || 0;

  const sortMap = {
    updated_desc: 'updated_at DESC',
    updated_asc: 'updated_at ASC',
    created_desc: 'created_at DESC',
    created_asc: 'created_at ASC',
    title_asc: 'title ASC',
    title_desc: 'title DESC'
  };
  const orderBy = sortMap[sort] || 'updated_at DESC';

  const offset = (page - 1) * limit;
  const selectValues = [...values, limit, offset];
  const selectSql = `
    SELECT id, user_id, title, subject, topic,
           SUBSTRING(content FROM 1 FOR 250) as content_preview,
           LENGTH(content) as content_length,
           learning_objectives, tags, status, version, created_at, updated_at
    FROM documents
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${idx} OFFSET $${idx + 1};
  `;

  const rowsResult = await query(selectSql, selectValues);

  return {
    documents: rowsResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function updateDocument(id, userId, expectedVersion, data) {
  const fields = [];
  const values = [id, userId, expectedVersion];
  let idx = 4;

  const allowed = [
    { key: 'title', col: 'title' },
    { key: 'subject', col: 'subject' },
    { key: 'topic', col: 'topic' },
    { key: 'content', col: 'content' },
    { key: 'learningObjectives', col: 'learning_objectives' },
    { key: 'tags', col: 'tags' },
    { key: 'status', col: 'status' }
  ];

  for (const item of allowed) {
    if (data[item.key] !== undefined) {
      fields.push(`${item.col} = $${idx}`);
      values.push(data[item.key]);
      idx++;
    }
  }

  if (fields.length === 0) {
    return findDocumentById(id);
  }

  fields.push('version = version + 1');
  fields.push('updated_at = NOW()');

  const sql = `
    UPDATE documents
    SET ${fields.join(', ')}
    WHERE id = $1 AND user_id = $2 AND version = $3
    RETURNING id, user_id, title, subject, topic, content, learning_objectives, tags, status, version, created_at, updated_at;
  `;

  const result = await query(sql, values);
  return result.rows[0] || null;
}

export async function deleteDocument(id, userId) {
  const sql = `
    DELETE FROM documents
    WHERE id = $1 AND user_id = $2
    RETURNING id;
  `;
  const result = await query(sql, [id, userId]);
  return result.rowCount > 0;
}
