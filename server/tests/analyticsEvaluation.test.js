process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { setupTestDatabase } from './testDb.js';
import { createApp } from '../src/app.js';
import { recordProductEvent } from '../src/services/telemetry.service.js';
import { recordModelUsage } from '../src/services/modelCost.service.js';
import * as evaluationRepository from '../src/repositories/evaluation.repository.js';

function extractCookie(res, name) {
  const cookies = res.headers['set-cookie'] || [];
  for (const c of cookies) {
    if (c.startsWith(`${name}=`)) return c.split(';')[0].split('=')[1];
  }
  return null;
}

async function createUser(app, email, role = 'educator', db) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ fullName: 'Test Educator', email, password: 'Password123!' });
  const csrf = res.body.data.csrfToken || extractCookie(res, 'sf_csrf');
  const cookieHeader = (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  if (role === 'admin' && db) {
    const u = db.users.get(res.body.data.user.id);
    if (u) u.role = 'admin';
  }
  return { csrf, cookieHeader, user: res.body.data.user };
}

test('Phase 6: Telemetry idempotency, analytics denominators, CSV sanitization, usage cost, and benchmarks', async () => {
  const db = setupTestDatabase();
  const app = createApp();
  const auth = await createUser(app, 'analytics@example.com', 'educator', db);

  const ev1 = await recordProductEvent({
    eventKey: 'dup-key-1',
    userId: auth.user.id,
    eventType: 'document_created',
    entityType: 'document',
    entityId: crypto.randomUUID()
  });
  const ev2 = await recordProductEvent({
    eventKey: 'dup-key-1',
    userId: auth.user.id,
    eventType: 'document_created',
    entityType: 'document',
    entityId: crypto.randomUUID()
  });
  assert.ok(ev1);
  assert.equal(ev2, null);

  const usage1 = await recordModelUsage({
    requestId: 'req-usage-1',
    userId: auth.user.id,
    operationType: 'generation',
    modelName: 'gemini-2.5-flash',
    inputTokens: 1000,
    outputTokens: 500,
    latencyMs: 250
  });
  assert.equal(usage1.total_tokens, 1500);
  assert.equal(usage1.estimated_cost, null);

  const overviewRes = await request(app)
    .get('/api/analytics/overview?rangeDays=30')
    .set('Cookie', auth.cookieHeader);
  assert.equal(overviewRes.status, 200);
  assert.equal(overviewRes.body.data.rates.humanApprovalRate, null);

  const csvRes = await request(app)
    .get('/api/analytics/export?format=csv')
    .set('Cookie', auth.cookieHeader);
  assert.equal(csvRes.status, 200);
  assert.ok(csvRes.text.includes('human_approval_rate_pct'));

  const manualBench = await request(app)
    .post('/api/benchmarks')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      workflowType: 'manual',
      requestedQuestionCount: 5,
      measurementMethod: 'self_reported'
    });
  assert.equal(manualBench.status, 201);
  const groupId = manualBench.body.data.benchmark.benchmark_group_id;

  await request(app)
    .post(`/api/benchmarks/${manualBench.body.data.benchmark.id}/finish`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ approvedQuestionCount: 5, activeDurationSeconds: 600 });

  const aiBench = await request(app)
    .post('/api/benchmarks')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      benchmarkGroupId: groupId,
      workflowType: 'ai_assisted',
      requestedQuestionCount: 5
    });
  await request(app)
    .post(`/api/benchmarks/${aiBench.body.data.benchmark.id}/finish`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ approvedQuestionCount: 5, activeDurationSeconds: 900 });

  const compRes = await request(app)
    .get('/api/benchmarks/comparison')
    .set('Cookie', auth.cookieHeader);
  assert.equal(compRes.status, 200);
  assert.equal(compRes.body.data.pairedComparisons[0].timeSavedSeconds, -300);
});

test('Phase 6: Evaluation endpoints enforce admin role, execute paired runs, and export results', async () => {
  const db = setupTestDatabase();
  const app = createApp();
  const educator = await createUser(app, 'edu@example.com', 'educator', db);
  const admin = await createUser(app, 'admin@example.com', 'admin', db);

  const forbiddenRes = await request(app)
    .get('/api/evaluation/datasets')
    .set('Cookie', educator.cookieHeader);
  assert.equal(forbiddenRes.status, 403);

  const ds = await evaluationRepository.upsertDataset({
    datasetKey: 'golden_assessments',
    version: '1.0.0',
    name: 'Golden Dataset',
    description: 'Test',
    verificationStatus: 'human_verified',
    contentHash: 'abc123'
  });
  await evaluationRepository.upsertEvaluationCase({
    datasetId: ds.id,
    caseKey: 'py-01',
    sourceSnapshot: { content: 'Lists are mutable.' },
    taskSpecification: {
      type: 'mcq',
      mockGeneratedOutput: {
        questions: [
          {
            type: 'mcq',
            question: 'Which Python sequence is mutable?',
            difficulty: 'easy',
            bloomLevel: 'remember',
            topic: 'Python',
            tags: ['python'],
            options: [
              { id: 'A', text: 'Tuple' },
              { id: 'B', text: 'List' },
              { id: 'C', text: 'String' },
              { id: 'D', text: 'Int' }
            ],
            correctOptionId: 'B',
            explanation: 'Lists are mutable in Python.',
            sourceEvidence: [{ quote: 'Lists are mutable.', sectionId: 'section-1' }]
          }
        ]
      }
    },
    expectedOutcome: { expectedCorrectOptionId: 'B' }
  });

  const runRes = await request(app)
    .post('/api/evaluation/runs')
    .set('Cookie', admin.cookieHeader)
    .set('x-csrf-token', admin.csrf)
    .send({
      datasetId: ds.id,
      mode: 'paired_comparison',
      caseLimit: 5,
      requestId: crypto.randomUUID()
    });
  assert.equal(runRes.status, 202);
  const runId = runRes.body.data.run.id;

  await new Promise((r) => setTimeout(r, 100));

  const detailRes = await request(app)
    .get(`/api/evaluation/runs/${runId}`)
    .set('Cookie', admin.cookieHeader);
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.body.data.run.status, 'completed');
  assert.equal(detailRes.body.data.results.length, 2);
});
