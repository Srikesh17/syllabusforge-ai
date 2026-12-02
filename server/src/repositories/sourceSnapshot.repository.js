import { query } from '../config/db.js';

export async function createSnapshot(dbClient, {
  batchId,
  documentTitle,
  documentVersion,
  sourceContent,
  sourceSections,
  sourceContentHash
}) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO generation_source_snapshots (
      batch_id, document_title, document_version, source_content,
      source_sections, source_content_hash
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING batch_id, document_title, document_version, source_content,
              source_sections, source_content_hash, created_at;
  `;
  const result = await runner.query(sql, [
    batchId,
    documentTitle,
    documentVersion,
    sourceContent,
    JSON.stringify(sourceSections),
    sourceContentHash
  ]);
  return result.rows[0];
}

export async function findSnapshotByBatchId(batchId, userId) {
  const sql = `
    SELECT gss.batch_id, gss.document_title, gss.document_version,
           gss.source_content, gss.source_sections, gss.source_content_hash, gss.created_at
    FROM generation_source_snapshots gss
    INNER JOIN generation_batches gb ON gb.id = gss.batch_id
    WHERE gss.batch_id = $1 AND gb.user_id = $2;
  `;
  const result = await query(sql, [batchId, userId]);
  return result.rows[0] || null;
}
