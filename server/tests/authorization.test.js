import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';

test('Authorization and User Isolation Suite', async (t) => {
  setupTestDatabase();
  const app = createApp();

  const userAReg = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'User A',
      email: 'userA@university.edu',
      password: 'Password123!'
    });
  const cookieA = [
    userAReg.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    userAReg.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrfA = userAReg.body.data.csrfToken;

  const userBReg = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'User B',
      email: 'userB@university.edu',
      password: 'Password123!'
    });
  const cookieB = [
    userBReg.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    userBReg.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrfB = userBReg.body.data.csrfToken;

  const docRes = await request(app)
    .post('/api/documents')
    .set('Cookie', cookieA)
    .set('x-csrf-token', csrfA)
    .send({
      title: 'User A Confidential Notes',
      content: 'Private educational content.'
    });
  const docAId = docRes.body.data.id;

  await t.test('User B cannot retrieve User A document', async () => {
    const res = await request(app)
      .get(`/api/documents/${docAId}`)
      .set('Cookie', cookieB);

    assert.equal(res.status, 404);
  });

  await t.test('User B cannot update User A document', async () => {
    const res = await request(app)
      .patch(`/api/documents/${docAId}`)
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB)
      .send({
        content: 'Tampered content',
        version: 1
      });

    assert.equal(res.status, 404);
  });

  await t.test('User B cannot duplicate User A document', async () => {
    const res = await request(app)
      .post(`/api/documents/${docAId}/duplicate`)
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB);

    assert.equal(res.status, 404);
  });

  await t.test('User B cannot delete User A document', async () => {
    const res = await request(app)
      .delete(`/api/documents/${docAId}`)
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB);

    assert.equal(res.status, 404);
  });

  await t.test('State-changing request rejects missing or mismatched CSRF token', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Cookie', cookieA)
      .send({
        title: 'Document with missing CSRF',
        content: 'Some text'
      });

    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, 'CSRF_ERROR');
  });
});
