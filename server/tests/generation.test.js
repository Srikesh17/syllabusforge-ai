process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';
import { setGeminiGeneratorOverride, clearGeminiGeneratorOverride } from '../src/services/gemini.service.js';
import { setBypassProviderConfigCheck } from '../src/services/generation.service.js';

test('Generation, Question Bank, History, and Security Suite', async (t) => {
  const db = setupTestDatabase();
  setBypassProviderConfigCheck(true);
  const app = createApp();

  t.after(() => {
    clearGeminiGeneratorOverride();
    setBypassProviderConfigCheck(false);
  });

  const regA = await request(app).post('/api/auth/register').send({
    fullName: 'Educator A',
    email: 'educatora@university.edu',
    password: 'Password123!'
  });
  const cookieA = [
    regA.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    regA.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrfA = regA.body.data.csrfToken;

  const regB = await request(app).post('/api/auth/register').send({
    fullName: 'Educator B',
    email: 'educatorb@university.edu',
    password: 'Password123!'
  });
  const cookieB = [
    regB.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    regB.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrfB = regB.body.data.csrfToken;

  const docRes = await request(app)
    .post('/api/documents')
    .set('Cookie', cookieA)
    .set('x-csrf-token', csrfA)
    .send({
      title: 'Python Collections',
      subject: 'Python',
      topic: 'Data Structures',
      content: 'Lists are mutable sequences in Python. Tuples are immutable sequences in Python.',
      status: 'ready'
    });
  const docId = docRes.body.data.id;

  let completedBatchId = null;
  let generatedQuestionId = null;

  await t.test('POST /api/generations succeeds for valid MCQ generation and persists snapshot & questions', async () => {
    setGeminiGeneratorOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 120,
      outputTokens: 250,
      latencyMs: 320,
      rawText: JSON.stringify({
        status: 'success',
        assessmentTitle: 'Python Collections Quiz',
        questions: [
          {
            type: 'mcq',
            question: 'Which Python collection is mutable?',
            difficulty: 'easy',
            bloomLevel: 'remember',
            topic: 'Python Collections',
            tags: ['python', 'lists'],
            options: [
              { id: 'A', text: 'Tuple' },
              { id: 'B', text: 'List' },
              { id: 'C', text: 'String' },
              { id: 'D', text: 'FrozenSet' }
            ],
            correctOptionId: 'B',
            explanation: 'Lists are mutable sequences in Python.',
            sourceEvidence: [{ quote: 'Lists are mutable sequences in Python.', sectionId: 'section-1' }]
          }
        ],
        warnings: []
      })
    }));

    const reqId = crypto.randomUUID();
    const res = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: reqId,
        assessmentTitle: 'Python Collections Quiz',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember',
        targetAudience: 'beginner'
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.batch.status, 'completed');
    assert.equal(res.body.data.questions.length, 1);

    completedBatchId = res.body.data.batch.id;
    generatedQuestionId = res.body.data.questions[0].id;

    const dupRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: reqId,
        assessmentTitle: 'Python Collections Quiz',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember',
        targetAudience: 'beginner'
      });

    assert.equal(dupRes.status, 201);
    assert.equal(dupRes.body.data.deduplicated, true);
    assert.equal(dupRes.body.data.batch.id, completedBatchId);
  });

  await t.test('POST /api/generations succeeds with bounded repair when first attempt has fabricated quote', async () => {
    let callCount = 0;
    setGeminiGeneratorOverride(async () => {
      callCount++;
      if (callCount === 1) {
        return {
          ok: true,
          modelName: 'gemini-2.5-flash',
          inputTokens: 100,
          outputTokens: 200,
          latencyMs: 200,
          rawText: JSON.stringify({
            status: 'success',
            assessmentTitle: 'Repaired Debugging Quiz',
            questions: [
              {
                type: 'debugging',
                question: 'Fix the tuple mutation bug.',
                language: 'python',
                difficulty: 'medium',
                bloomLevel: 'apply',
                topic: 'Tuples',
                tags: ['python'],
                buggyCode: 't = (1, 2)\nt[0] = 3',
                expectedBehavior: 'Modify element 0',
                bugDescription: 'Tuples are immutable',
                correctedCode: 't = [1, 2]\nt[0] = 3',
                explanation: 'Lists are mutable while tuples are immutable.',
                sourceEvidence: [{ quote: 'Fabricated quote not in document', sectionId: 'section-1' }]
              }
            ],
            warnings: []
          })
        };
      }
      return {
        ok: true,
        modelName: 'gemini-2.5-flash',
        inputTokens: 150,
        outputTokens: 220,
        latencyMs: 250,
        rawText: JSON.stringify({
          status: 'success',
          assessmentTitle: 'Repaired Debugging Quiz',
          questions: [
            {
              type: 'debugging',
              question: 'Fix the tuple mutation bug.',
              language: 'python',
              difficulty: 'medium',
              bloomLevel: 'apply',
              topic: 'Tuples',
              tags: ['python'],
              buggyCode: 't = (1, 2)\nt[0] = 3',
              expectedBehavior: 'Modify element 0',
              bugDescription: 'Tuples are immutable',
              correctedCode: 't = [1, 2]\nt[0] = 3',
              explanation: 'Lists are mutable while tuples are immutable.',
              sourceEvidence: [{ quote: 'Tuples are immutable sequences in Python.', sectionId: 'section-1' }]
            }
          ],
          warnings: []
        })
      };
    });

    const res = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Repaired Debugging Quiz',
        questionType: 'debugging',
        questionCount: 1,
        difficulty: 'medium',
        bloomLevel: 'apply',
        targetAudience: 'intermediate',
        programmingLanguage: 'python'
      });

    assert.equal(res.status, 201);
    assert.equal(callCount, 2);
    assert.equal(res.body.data.batch.status, 'completed');
    assert.equal(res.body.data.questions[0].question_type, 'debugging');
  });

  await t.test('POST /api/generations marks batch failed when provider times out and supports retry', async () => {
    setGeminiGeneratorOverride(async () => ({
      ok: false,
      errorCategory: 'timeout',
      message: 'AI generation request timed out.',
      latencyMs: 60000
    }));

    const failRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Timeout Test',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember',
        targetAudience: 'beginner'
      });

    assert.equal(failRes.status, 201);
    assert.equal(failRes.body.data.batch.status, 'failed');
    assert.equal(failRes.body.data.batch.error_code, 'timeout');
    assert.equal(failRes.body.data.questions.length, 0);

    const failedBatchId = failRes.body.data.batch.id;

    setGeminiGeneratorOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 90,
      outputTokens: 180,
      latencyMs: 210,
      rawText: JSON.stringify({
        status: 'success',
        assessmentTitle: 'Timeout Test',
        questions: [
          {
            type: 'mcq',
            question: 'Which Python sequence is immutable?',
            difficulty: 'easy',
            bloomLevel: 'remember',
            topic: 'Tuples',
            tags: ['python'],
            options: [
              { id: 'A', text: 'List' },
              { id: 'B', text: 'Tuple' },
              { id: 'C', text: 'Dict' },
              { id: 'D', text: 'Set' }
            ],
            correctOptionId: 'B',
            explanation: 'Tuples are immutable sequences.',
            sourceEvidence: [{ quote: 'Tuples are immutable sequences in Python.', sectionId: 'section-1' }]
          }
        ],
        warnings: []
      })
    }));

    const retryRes = await request(app)
      .post(`/api/generations/${failedBatchId}/retry`)
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA);

    assert.equal(retryRes.status, 201);
    assert.equal(retryRes.body.data.batch.status, 'completed');
    assert.equal(retryRes.body.data.questions.length, 1);
  });

  await t.test('POST /api/generations rejects incompatible Create+MCQ and invalid mixed distribution', async () => {
    const createMcqRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Invalid Create MCQ',
        questionType: 'mcq',
        questionCount: 2,
        difficulty: 'medium',
        bloomLevel: 'create'
      });
    assert.equal(createMcqRes.status, 400);

    const mixedBadRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Bad Mixed Sum',
        questionType: 'mixed',
        questionCount: 5,
        typeDistribution: { mcq: 2, debugging: 1 },
        difficulty: 'medium',
        bloomLevel: 'apply',
        programmingLanguage: 'python'
      });
    assert.equal(mixedBadRes.status, 400);
  });

  await t.test('GET /api/generations and GET /api/questions enforce user isolation', async () => {
    const listA = await request(app).get('/api/generations').set('Cookie', cookieA);
    assert.equal(listA.status, 200);
    assert.ok(listA.body.data.batches.length >= 3);

    const qListA = await request(app).get('/api/questions').set('Cookie', cookieA);
    assert.equal(qListA.status, 200);
    assert.ok(qListA.body.data.questions.length >= 3);

    const crossBatch = await request(app).get(`/api/generations/${completedBatchId}`).set('Cookie', cookieB);
    assert.equal(crossBatch.status, 404);

    const crossQuestion = await request(app).get(`/api/questions/${generatedQuestionId}`).set('Cookie', cookieB);
    assert.equal(crossQuestion.status, 404);

    const crossGenerate = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Cross Tenant Attack',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember'
      });
    assert.equal(crossGenerate.status, 404);
  });

  await t.test('GET /api/dashboard/overview returns real generation and question counts', async () => {
    const dashA = await request(app).get('/api/dashboard/overview').set('Cookie', cookieA);
    assert.equal(dashA.status, 200);
    assert.ok(dashA.body.data.totalBatches >= 3);
    assert.ok(dashA.body.data.completedBatches >= 3);
    assert.ok(dashA.body.data.totalQuestions >= 3);
    assert.ok(dashA.body.data.mcqCount >= 2);
    assert.ok(dashA.body.data.debuggingCount >= 1);
  });
});
