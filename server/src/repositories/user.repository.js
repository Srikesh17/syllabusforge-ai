import { query } from '../config/db.js';

export async function createUser(dbClient, { fullName, email, passwordHash }) {
  const runner = dbClient || { query };
  const sql = `
    INSERT INTO users (full_name, email, password_hash, role)
    VALUES ($1, $2, $3, 'educator')
    RETURNING id, full_name, email, role, created_at, updated_at;
  `;
  const result = await runner.query(sql, [fullName, email.toLowerCase(), passwordHash]);
  return result.rows[0];
}

export async function findUserByEmail(email) {
  const sql = `
    SELECT id, full_name, email, password_hash, role, created_at, updated_at
    FROM users
    WHERE LOWER(email) = LOWER($1);
  `;
  const result = await query(sql, [email.trim()]);
  return result.rows[0] || null;
}

export async function findUserById(id) {
  const sql = `
    SELECT id, full_name, email, role, created_at, updated_at
    FROM users
    WHERE id = $1;
  `;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

export async function updateUserName(id, fullName) {
  const sql = `
    UPDATE users
    SET full_name = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING id, full_name, email, role, created_at, updated_at;
  `;
  const result = await query(sql, [fullName, id]);
  return result.rows[0] || null;
}
