import { query } from '../config/db.js';

export async function createAutomationConfig(userId, payload) {
  const sql = `
    INSERT INTO automation_configs (
      user_id, name, workflow_type, source_document_id, source_snapshot_policy,
      generation_configuration, schedule_configuration, timezone, status, next_run_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING *;
  `;
  const result = await query(sql, [
    userId,
    payload.name,
    payload.workflowType,
    payload.sourceDocumentId || null,
    payload.sourceSnapshotPolicy || 'latest_at_run',
    JSON.stringify(payload.generationConfiguration || {}),
    JSON.stringify(payload.scheduleConfiguration || {}),
    payload.timezone || 'UTC',
    payload.status || 'paused',
    payload.nextRunAt || null
  ]);
  return result.rows[0];
}

export async function listAutomationConfigs(userId) {
  const sql = `
    SELECT ac.*, d.title AS document_title
    FROM automation_configs ac
    LEFT JOIN documents d ON d.id = ac.source_document_id
    WHERE ac.user_id = $1 AND ac.status != 'archived'
    ORDER BY ac.updated_at DESC;
  `;
  const result = await query(sql, [userId]);
  return result.rows;
}

export async function findAutomationConfigById(automationId, userId) {
  const sql = `
    SELECT ac.*, d.title AS document_title
    FROM automation_configs ac
    LEFT JOIN documents d ON d.id = ac.source_document_id
    WHERE ac.id = $1 AND ac.user_id = $2;
  `;
  const result = await query(sql, [automationId, userId]);
  return result.rows[0] || null;
}

export async function updateAutomationConfig(automationId, userId, updates) {
  const fields = [];
  const values = [automationId, userId];
  let idx = 3;

  const map = {
    name: 'name',
    sourceDocumentId: 'source_document_id',
    sourceSnapshotPolicy: 'source_snapshot_policy',
    timezone: 'timezone',
    status: 'status',
    nextRunAt: 'next_run_at',
    lastRunAt: 'last_run_at'
  };

  for (const [k, col] of Object.entries(map)) {
    if (updates[k] !== undefined) {
      fields.push(`${col} = $${idx}`);
      values.push(updates[k]);
      idx++;
    }
  }
  if (updates.generationConfiguration !== undefined) {
    fields.push(`generation_configuration = $${idx}`);
    values.push(JSON.stringify(updates.generationConfiguration));
    idx++;
  }
  if (updates.scheduleConfiguration !== undefined) {
    fields.push(`schedule_configuration = $${idx}`);
    values.push(JSON.stringify(updates.scheduleConfiguration));
    idx++;
  }

  if (fields.length === 0) {
    return findAutomationConfigById(automationId, userId);
  }

  const sql = `
    UPDATE automation_configs
    SET ${fields.join(', ')}, version = version + 1, updated_at = NOW()
    WHERE id = $1 AND user_id = $2
    RETURNING *;
  `;
  const result = await query(sql, values);
  return result.rows[0] || null;
}

export async function listDueAutomationConfigs() {
  const sql = `
    SELECT *
    FROM automation_configs
    WHERE status = 'enabled' AND next_run_at IS NOT NULL AND next_run_at <= NOW()
    ORDER BY next_run_at ASC
    LIMIT 20;
  `;
  const result = await query(sql);
  return result.rows;
}
