import { query } from '../config/db.js';

export async function createProfile(dbClient, { userId, organization = '', designation = '', specialization = '', bio = '', timezone = 'UTC' }) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO user_profiles (user_id, organization, designation, specialization, bio, timezone)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING user_id, organization, designation, specialization, bio, avatar_url, timezone, updated_at;
  `;
  const result = await runner.query(sql, [userId, organization, designation, specialization, bio, timezone]);
  return result.rows[0];
}

export async function findProfileByUserId(userId) {
  const sql = `
    SELECT user_id, organization, designation, specialization, bio, avatar_url, timezone, updated_at
    FROM user_profiles
    WHERE user_id = $1;
  `;
  const result = await query(sql, [userId]);
  return result.rows[0] || null;
}

export async function updateProfile(userId, data) {
  const fields = [];
  const values = [userId];
  let index = 2;

  const allowed = ['organization', 'designation', 'specialization', 'bio', 'timezone'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${index}`);
      values.push(data[key]);
      index++;
    }
  }

  if (fields.length === 0) {
    return findProfileByUserId(userId);
  }

  fields.push('updated_at = NOW()');

  const sql = `
    UPDATE user_profiles
    SET ${fields.join(', ')}
    WHERE user_id = $1
    RETURNING user_id, organization, designation, specialization, bio, avatar_url, timezone, updated_at;
  `;
  const result = await query(sql, values);
  return result.rows[0] || null;
}
