process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { setupTestDatabase } from './testDb.js';
import { createApp } from '../src/app.js';
import {
  setGeminiGeneratorOverride,
  setGeminiCriticOverride,
  clearGeminiGeneratorOverride,
  clearGeminiCriticOverride
} from '../src/services/gemini.service.js';
import { setBypassProviderConfigCheck } from '../src/services/generation.service.js';
import { setBypassAuditProviderCheck } from '../src/services/audit.service.js';

function extractCookie(res, name) {
  const cookies = res.headers['set-cookie'] || [];
  for (const c of cookies) {
    if (c.startsWith(`${name}=`)) {
      return c.split(';')[0].split('=')[1];
    }
  }
  return null;
}

async function createAuthenticatedUser(app, email) {
  const signupRes = await request(app)
    .post('/api/auth/register')
    .send({ fullName: 'SME Reviewer', email, password: 'Password123!' });
  const csrf = signupRes.body.data.csrfToken || extractCookie(signupRes, 'sf_csrf');
  const cookieHeader = (signupRes.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  return { csrf, cookieHeader, user: signupRes.body.data.user };
}

function makeCriticResponse(isCritical, issues = []) {
  return {
    ok: true,
    modelName: 'gemini-2.5-flash',
    inputTokens: 120,
    outputTokens: 150,
    latencyMs: 180,
    rawText: JSON.stringify({
      schemaVersion: '1.0',
      assessment: 'assessed',
      dimensions: {
        factualCorrectness: isCritical ? 30 : 95,
        answerConsistency: isCritical ? 30 : 95,
        sourceGrounding: 95,
        clarity: 95,
        questionTypeQuality: 90,
        bloomAlignment: 95,
        difficultyAlignment: 95,
        explanationQuality: 95
      },
      answerAssessment: {
        status: isCritical ? 'incorrect' : 'correct',
        suggestedCorrectOptionId: 'A',
        explanation: 'Evaluated against source.'
      },
      issues,
      summary: 'Evaluation complete.',
      uncertainties: []
    })
  };
}

async function seedQuestionWithAudit(app, auth, isCritical = false, issues = []) {
  setBypassProviderConfigCheck(true);
  setBypassAuditProviderCheck(true);

  setGeminiGeneratorOverride(async () => ({
    ok: true,
    modelName: 'gemini-2.5-flash',
    inputTokens: 100,
    outputTokens: 200,
    latencyMs: 150,
    rawText: JSON.stringify({
      status: 'success',
      assessmentTitle: 'Stacks Quiz',
      questions: [
        {
          type: 'mcq',
          question: 'Which data structure uses LIFO ordering for element removal?',
          difficulty: 'easy',
          bloomLevel: 'remember',
          topic: 'Stacks',
          tags: ['stacks', 'data-structures'],
          options: [
            { id: 'A', text: 'Stack' },
            { id: 'B', text: 'Queue' },
            { id: 'C', text: 'Linked List' },
            { id: 'D', text: 'Hash Table' }
          ],
          correctOptionId: 'A',
          explanation: 'A stack follows Last-In First-Out (LIFO) ordering.',
          sourceEvidence: [{ quote: 'A stack follows LIFO ordering.', sectionId: 'section-1' }]
        }
      ],
      warnings: []
    })
  }));

  setGeminiCriticOverride(async () => makeCriticResponse(isCritical, issues));

  const docRes = await request(app)
    .post('/api/documents')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      title: 'Stacks Guide',
      subject: 'Computer Science',
      topic: 'Stacks',
      status: 'ready',
      content: 'A stack follows LIFO ordering. Push adds an item and pop removes the top item.'
    });

  const genRes = await request(app)
    .post('/api/generations')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      documentId: docRes.body.data.id,
      assessmentTitle: 'Stacks Quiz',
      questionType: 'mcq',
      questionCount: 1,
      difficulty: 'easy',
      bloomLevel: 'remember',
      requestId: crypto.randomUUID()
    });

  return genRes.body.data.questions[0];
}

test('Phase 5: Human review workflow, draft autosave concurrency, human revision, and approval policy', async () => {
  setupTestDatabase();
  const app = createApp();
  const auth = await createAuthenticatedUser(app, 'reviewer1@example.com');

  const question = await seedQuestionWithAudit(app, auth, true, [
    {
      category: 'factual_error',
      severity: 'critical',
      field: 'questionText',
      description: 'Needs clarification.',
      suggestedFix: 'Clarify LIFO behavior.',
      sourceEvidence: [{ quote: 'A stack follows LIFO ordering.', sectionId: 'section-1' }]
    }
  ]);

  const queueRes = await request(app)
    .get('/api/reviews')
    .set('Cookie', auth.cookieHeader);
  assert.equal(queueRes.status, 200);
  assert.equal(queueRes.body.data.items.length, 1);

  const detailRes = await request(app)
    .get(`/api/reviews/${question.id}`)
    .set('Cookie', auth.cookieHeader);
  assert.equal(detailRes.status, 200);
  assert.equal(detailRes.body.data.approvalEligibility.eligible, false);

  const blockedApprove = await request(app)
    .post(`/api/reviews/${question.id}/approve`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ notes: 'Try approving with critical issue' });
  assert.equal(blockedApprove.status, 422);

  const draft1 = await request(app)
    .put(`/api/reviews/${question.id}/draft`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      baseRevisionId: question.active_revision_id,
      draftSnapshot: { questionText: 'Draft v1 edit' },
      editReason: 'Clarifying wording'
    });
  assert.equal(draft1.status, 200);
  assert.equal(draft1.body.data.draft.version, 1);

  const draftConflict = await request(app)
    .put(`/api/reviews/${question.id}/draft`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      baseRevisionId: question.active_revision_id,
      draftSnapshot: { questionText: 'Stale draft' },
      expectedVersion: 99
    });
  assert.equal(draftConflict.status, 409);

  setGeminiCriticOverride(async () => makeCriticResponse(false, []));

  const commitRes = await request(app)
    .post(`/api/questions/${question.id}/revisions`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      editReason: 'Clarified stack LIFO prompt',
      baseRevisionId: question.active_revision_id,
      snapshot: {
        questionType: 'mcq',
        questionText: 'Which linear data structure removes elements in Last-In First-Out (LIFO) order?',
        difficulty: 'easy',
        bloomLevel: 'remember',
        topic: 'Stacks',
        tags: ['stacks'],
        questionData: {
          options: [
            { id: 'A', text: 'Stack' },
            { id: 'B', text: 'Queue' },
            { id: 'C', text: 'Linked List' },
            { id: 'D', text: 'Hash Table' }
          ],
          correctOptionId: 'A'
        },
        explanation: 'A stack follows LIFO ordering where the most recently pushed element is popped first.',
        sourceEvidence: [{ quote: 'A stack follows LIFO ordering.', sectionId: 'section-1' }]
      }
    });
  assert.equal(commitRes.status, 201);
  assert.equal(commitRes.body.data.revision.revision_origin, 'human_edit');

  const approveRes = await request(app)
    .post(`/api/reviews/${question.id}/approve`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ notes: 'Verified and approved.' });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.body.data.reviewState.review_status, 'approved');

  const otherAuth = await createAuthenticatedUser(app, 'intruder@example.com');
  const forbiddenDetail = await request(app)
    .get(`/api/reviews/${question.id}`)
    .set('Cookie', otherAuth.cookieHeader);
  assert.equal(forbiddenDetail.status, 404);

  clearGeminiGeneratorOverride();
  clearGeminiCriticOverride();
  setBypassProviderConfigCheck(false);
  setBypassAuditProviderCheck(false);
});

test('Phase 5: Bulk review partial failures and review session heartbeat capping', async () => {
  setupTestDatabase();
  const app = createApp();
  const auth = await createAuthenticatedUser(app, 'bulk@example.com');

  const qPass = await seedQuestionWithAudit(app, auth, false, []);
  const qCrit = await seedQuestionWithAudit(app, auth, true, [
    {
      category: 'factual_error',
      severity: 'critical',
      field: 'questionText',
      description: 'Broken fact.',
      suggestedFix: 'Fix fact.',
      sourceEvidence: [{ quote: 'A stack follows LIFO ordering.', sectionId: 'section-1' }]
    }
  ]);

  const bulkRes = await request(app)
    .post('/api/reviews/bulk')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      questionIds: [qPass.id, qCrit.id],
      action: 'approve',
      notes: 'Bulk approval test'
    });
  assert.equal(bulkRes.status, 200);
  assert.equal(bulkRes.body.data.succeededCount, 1);
  assert.equal(bulkRes.body.data.failedCount, 1);

  const sessionStart = await request(app)
    .post(`/api/reviews/${qPass.id}/sessions`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf);
  assert.equal(sessionStart.status, 201);
  const sessionId = sessionStart.body.data.session.id;

  const beatRes = await request(app)
    .post(`/api/review-sessions/${sessionId}/heartbeat`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ elapsedSeconds: 250 });
  assert.equal(beatRes.status, 200);
  assert.ok(beatRes.body.data.session.active_seconds <= 30);

  clearGeminiGeneratorOverride();
  clearGeminiCriticOverride();
  setBypassProviderConfigCheck(false);
  setBypassAuditProviderCheck(false);
});
