import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';

test('Documents API Suite', async (t) => {
  setupTestDatabase();
  const app = createApp();

  const regRes = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'Doc Educator',
      email: 'doc@university.edu',
      password: 'Password123!'
    });

  const authCookie = regRes.headers['set-cookie'].find((c) => c.includes('sf_token='));
  const csrfCookie = regRes.headers['set-cookie'].find((c) => c.includes('sf_csrf='));
  const csrfToken = regRes.body.data.csrfToken;
  const cookieHeader = [authCookie, csrfCookie];

  let createdDocId = null;
  let currentVersion = 1;

  await t.test('POST /api/documents creates document in draft status', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken)
      .send({
        title: 'Binary Search Trees',
        subject: 'Data Structures',
        topic: 'Trees',
        content: 'BST operations: insertion, lookup, and deletion.',
        learningObjectives: 'Understand tree balancing and time complexity.',
        tags: ['dsa', 'trees', 'algorithms']
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.title, 'Binary Search Trees');
    assert.equal(res.body.data.status, 'draft');
    assert.equal(res.body.data.version, 1);

    createdDocId = res.body.data.id;
    currentVersion = res.body.data.version;
  });

  await t.test('POST /api/documents rejects marking ready when content is empty', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken)
      .send({
        title: 'Empty Ready Doc',
        content: '',
        status: 'ready'
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  await t.test('GET /api/documents lists user documents', async () => {
    const res = await request(app)
      .get('/api/documents')
      .set('Cookie', cookieHeader);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data.documents));
    assert.equal(res.body.data.documents.length, 1);
    assert.equal(res.body.data.pagination.total, 1);
  });

  await t.test('GET /api/documents/:id retrieves complete document', async () => {
    const res = await request(app)
      .get(`/api/documents/${createdDocId}`)
      .set('Cookie', cookieHeader);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.id, createdDocId);
    assert.equal(res.body.data.title, 'Binary Search Trees');
  });

  await t.test('PATCH /api/documents/:id updates document and increments version', async () => {
    const res = await request(app)
      .patch(`/api/documents/${createdDocId}`)
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken)
      .send({
        content: 'Updated content for binary search trees.',
        status: 'ready',
        version: currentVersion
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.version, currentVersion + 1);
    assert.equal(res.body.data.status, 'ready');

    currentVersion = res.body.data.version;
  });

  await t.test('PATCH /api/documents/:id returns 409 conflict on stale version', async () => {
    const res = await request(app)
      .patch(`/api/documents/${createdDocId}`)
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken)
      .send({
        content: 'Conflicting edit with old version.',
        version: currentVersion - 1
      });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VERSION_CONFLICT');
  });

  await t.test('POST /api/documents/:id/duplicate duplicates document', async () => {
    const res = await request(app)
      .post(`/api/documents/${createdDocId}/duplicate`)
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.notEqual(res.body.data.id, createdDocId);
    assert.equal(res.body.data.title, 'Binary Search Trees (Copy)');
    assert.equal(res.body.data.status, 'draft');
    assert.equal(res.body.data.version, 1);
  });

  await t.test('DELETE /api/documents/:id deletes document', async () => {
    const res = await request(app)
      .delete(`/api/documents/${createdDocId}`)
      .set('Cookie', cookieHeader)
      .set('x-csrf-token', csrfToken);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const getRes = await request(app)
      .get(`/api/documents/${createdDocId}`)
      .set('Cookie', cookieHeader);

    assert.equal(getRes.status, 404);
  });
});
