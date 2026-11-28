import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';

test('Authentication API Suite', async (t) => {
  setupTestDatabase();
  const app = createApp();

  let authCookie = null;
  let csrfToken = null;

  await t.test('POST /api/auth/register creates user and profile', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Jane Educator',
        email: 'Jane@University.edu',
        password: 'Password123!'
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'jane@university.edu');
    assert.equal(res.body.data.user.role, 'educator');
    assert.equal(res.body.data.user.password_hash, undefined);
    assert.ok(res.body.data.csrfToken);

    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    const hasAuthCookie = cookies.some((c) => c.includes('sf_token=') && c.includes('HttpOnly'));
    assert.ok(hasAuthCookie);

    authCookie = cookies.find((c) => c.includes('sf_token='));
    csrfToken = res.body.data.csrfToken;
  });

  await t.test('POST /api/auth/register rejects duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Another Name',
        email: 'JANE@university.edu',
        password: 'Password123!'
      });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'EMAIL_ALREADY_EXISTS');
  });

  await t.test('POST /api/auth/register rejects invalid inputs', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'J',
        email: 'notanemail',
        password: 'short'
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  await t.test('POST /api/auth/login succeeds with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'jane@university.edu',
        password: 'Password123!'
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'jane@university.edu');
    assert.equal(res.body.data.user.password_hash, undefined);
  });

  await t.test('POST /api/auth/login fails with invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'jane@university.edu',
        password: 'WrongPassword123!'
      });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  await t.test('GET /api/auth/me returns current user for valid session', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [authCookie]);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'jane@university.edu');
  });

  await t.test('GET /api/auth/me rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  await t.test('POST /api/auth/logout clears auth cookie', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [authCookie]);

    assert.equal(res.status, 200);
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies.some((c) => c.includes('sf_token=;') || c.includes('sf_token=deleted') || c.includes('Expires=')));
  });
});
