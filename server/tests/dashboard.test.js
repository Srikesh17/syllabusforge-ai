import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';

test('Dashboard and Profile Suite', async (t) => {
  setupTestDatabase();
  const app = createApp();

  const regRes = await request(app)
    .post('/api/auth/register')
    .send({
      fullName: 'Analytics Educator',
      email: 'analytics@university.edu',
      password: 'Password123!'
    });
  const cookie = [
    regRes.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    regRes.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrf = regRes.body.data.csrfToken;

  await t.test('GET /api/dashboard/overview returns accurate zero statistics for new account', async () => {
    const res = await request(app)
      .get('/api/dashboard/overview')
      .set('Cookie', cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.totalDocuments, 0);
    assert.equal(res.body.data.draftDocuments, 0);
    assert.equal(res.body.data.readyDocuments, 0);
    assert.equal(res.body.data.archivedDocuments, 0);
  });

  await t.test('GET /api/dashboard/overview increments counts after creating documents', async () => {
    await request(app)
      .post('/api/documents')
      .set('Cookie', cookie)
      .set('x-csrf-token', csrf)
      .send({
        title: 'Doc 1',
        content: 'Sample content 1',
        status: 'draft'
      });

    await request(app)
      .post('/api/documents')
      .set('Cookie', cookie)
      .set('x-csrf-token', csrf)
      .send({
        title: 'Doc 2',
        content: 'Sample content 2',
        status: 'ready'
      });

    const res = await request(app)
      .get('/api/dashboard/overview')
      .set('Cookie', cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.totalDocuments, 2);
    assert.equal(res.body.data.draftDocuments, 1);
    assert.equal(res.body.data.readyDocuments, 1);
  });

  await t.test('GET /api/users/me and PATCH /api/users/me manage profile', async () => {
    const getRes = await request(app)
      .get('/api/users/me')
      .set('Cookie', cookie);

    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.fullName, 'Analytics Educator');

    const patchRes = await request(app)
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .set('x-csrf-token', csrf)
      .send({
        organization: 'Stanford Engineering',
        designation: 'Associate Professor',
        timezone: 'America/Los_Angeles'
      });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.organization, 'Stanford Engineering');
    assert.equal(patchRes.body.data.designation, 'Associate Professor');
    assert.equal(patchRes.body.data.timezone, 'America/Los_Angeles');
  });

  await t.test('GET /api/health returns healthy service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'healthy');
  });
});
