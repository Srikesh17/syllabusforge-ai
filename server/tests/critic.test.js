process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { setupTestDatabase } from './testDb.js';
import {
  setGeminiGeneratorOverride,
  clearGeminiGeneratorOverride,
  setGeminiCriticOverride,
  clearGeminiCriticOverride
} from '../src/services/gemini.service.js';
import { setBypassProviderConfigCheck } from '../src/services/generation.service.js';
import { setBypassAuditProviderCheck } from '../src/services/audit.service.js';
import { setBypassRegenProviderCheck } from '../src/services/regeneration.service.js';
import { calculateQualityAssessment } from '../src/services/qualityScoring.service.js';

test('Generator-Critic Pipeline, Quality Scoring, Regeneration, and Isolation Suite', async (t) => {
  setupTestDatabase();
  setBypassProviderConfigCheck(true);
  setBypassAuditProviderCheck(true);
  setBypassRegenProviderCheck(true);
  const app = createApp();

  t.after(() => {
    clearGeminiGeneratorOverride();
    clearGeminiCriticOverride();
    setBypassProviderConfigCheck(false);
    setBypassAuditProviderCheck(false);
    setBypassRegenProviderCheck(false);
  });

  const regA = await request(app).post('/api/auth/register').send({
    fullName: 'Critic Tester A',
    email: 'critica@university.edu',
    password: 'Password123!'
  });
  const cookieA = [
    regA.headers['set-cookie'].find((c) => c.includes('sf_token=')),
    regA.headers['set-cookie'].find((c) => c.includes('sf_csrf='))
  ];
  const csrfA = regA.body.data.csrfToken;

  const regB = await request(app).post('/api/auth/register').send({
    fullName: 'Critic Tester B',
    email: 'criticb@university.edu',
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
      topic: 'Sequences',
      content: 'Lists are mutable collections in Python. Tuples are immutable collections in Python.',
      status: 'ready'
    });
  const docId = docRes.body.data.id;

  let questionId = null;
  let revision1Id = null;
  let initialAuditReportId = null;

  await t.test('Quality Scoring Service computes weighted score, enforces critical overrides, and handles inconclusive', () => {
    const passed = calculateQualityAssessment({
      assessment: 'assessed',
      dimensions: {
        factualCorrectness: 95,
        answerConsistency: 90,
        sourceGrounding: 90,
        clarity: 85,
        questionTypeQuality: 90,
        bloomAlignment: 85,
        difficultyAlignment: 85,
        explanationQuality: 90
      },
      issues: []
    });
    assert.equal(passed.qualityOutcome, 'passed');
    assert.ok(passed.overallScore >= 85);

    const criticalOverride = calculateQualityAssessment({
      assessment: 'assessed',
      dimensions: {
        factualCorrectness: 95,
        answerConsistency: 95,
        sourceGrounding: 95,
        clarity: 95,
        questionTypeQuality: 95,
        bloomAlignment: 95,
        difficultyAlignment: 95,
        explanationQuality: 95
      },
      issues: [
        {
          category: 'incorrect_answer',
          severity: 'minor',
          field: 'correctOptionId',
          description: 'Answer is wrong'
        }
      ]
    });
    assert.equal(criticalOverride.qualityOutcome, 'critical_issues');
    assert.equal(criticalOverride.issues[0].severity, 'critical');

    const inconclusive = calculateQualityAssessment({
      assessment: 'inconclusive',
      dimensions: {
        factualCorrectness: null,
        answerConsistency: 80,
        sourceGrounding: 80,
        clarity: 90,
        questionTypeQuality: 90,
        bloomAlignment: 90,
        difficultyAlignment: 90,
        explanationQuality: 90
      },
      issues: []
    });
    assert.equal(inconclusive.qualityOutcome, 'inconclusive');
    assert.equal(inconclusive.overallScore, null);
  });

  await t.test('Generator-Critic chaining automatically audits generated questions using separate inference requests', async () => {
    let generatorCalls = 0;
    let criticCalls = 0;

    setGeminiGeneratorOverride(async () => {
      generatorCalls++;
      return {
        ok: true,
        modelName: 'gemini-2.5-flash',
        inputTokens: 100,
        outputTokens: 200,
        latencyMs: 150,
        rawText: JSON.stringify({
          status: 'success',
          assessmentTitle: 'Collections Quiz',
          questions: [
            {
              type: 'mcq',
              question: 'Which Python collection supports item assignment?',
              difficulty: 'easy',
              bloomLevel: 'remember',
              topic: 'Collections',
              tags: ['python'],
              options: [
                { id: 'A', text: 'Tuple' },
                { id: 'B', text: 'List' },
                { id: 'C', text: 'String' },
                { id: 'D', text: 'FrozenSet' }
              ],
              correctOptionId: 'A',
              explanation: 'Tuples support item assignment.',
              sourceEvidence: [{ quote: 'Tuples are immutable collections in Python.', sectionId: 'section-1' }]
            }
          ],
          warnings: []
        })
      };
    });

    setGeminiCriticOverride(async () => {
      criticCalls++;
      return {
        ok: true,
        modelName: 'gemini-2.5-flash',
        inputTokens: 140,
        outputTokens: 180,
        latencyMs: 210,
        rawText: JSON.stringify({
          schemaVersion: '1.0',
          assessment: 'assessed',
          dimensions: {
            factualCorrectness: 20,
            answerConsistency: 20,
            sourceGrounding: 30,
            clarity: 90,
            questionTypeQuality: 85,
            bloomAlignment: 90,
            difficultyAlignment: 90,
            explanationQuality: 20
          },
          answerAssessment: {
            status: 'incorrect',
            suggestedCorrectOptionId: 'B',
            explanation: 'Lists are mutable; tuples are immutable.'
          },
          issues: [
            {
              category: 'incorrect_answer',
              severity: 'critical',
              field: 'correctOptionId',
              description: 'Tuple is immutable and does not support item assignment.',
              suggestedFix: 'Change correctOptionId to B (List) and update explanation.',
              sourceEvidence: [{ sectionId: 'section-1', quote: 'Lists are mutable collections in Python.' }]
            }
          ],
          summary: 'Declared answer contradicts source material.',
          uncertainties: []
        })
      };
    });

    const genRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Collections Quiz',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember'
      });

    assert.equal(genRes.status, 201);
    assert.equal(generatorCalls, 1);
    assert.equal(criticCalls, 1);
    assert.equal(genRes.body.data.questions.length, 1);

    const q = genRes.body.data.questions[0];
    questionId = q.id;
    revision1Id = q.active_revision_id;
    initialAuditReportId = q.latest_audit_report_id;

    assert.equal(q.latest_quality_outcome, 'critical_issues');
    assert.ok(initialAuditReportId);
  });

  await t.test('Feedback-driven regeneration creates immutable Revision 2, audits it, and preserves Revision 1', async () => {
    setGeminiGeneratorOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 130,
      outputTokens: 210,
      latencyMs: 180,
      rawText: JSON.stringify({
        status: 'success',
        assessmentTitle: 'Collections Quiz',
        questions: [
          {
            type: 'mcq',
            question: 'Which Python collection supports item assignment?',
            difficulty: 'easy',
            bloomLevel: 'remember',
            topic: 'Collections',
            tags: ['python'],
            options: [
              { id: 'A', text: 'Tuple' },
              { id: 'B', text: 'List' },
              { id: 'C', text: 'String' },
              { id: 'D', text: 'FrozenSet' }
            ],
            correctOptionId: 'B',
            explanation: 'Lists are mutable collections in Python and support item assignment.',
            sourceEvidence: [{ quote: 'Lists are mutable collections in Python.', sectionId: 'section-1' }]
          }
        ],
        warnings: []
      })
    }));

    setGeminiCriticOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 120,
      outputTokens: 150,
      latencyMs: 160,
      rawText: JSON.stringify({
        schemaVersion: '1.0',
        assessment: 'assessed',
        dimensions: {
          factualCorrectness: 95,
          answerConsistency: 95,
          sourceGrounding: 95,
          clarity: 90,
          questionTypeQuality: 90,
          bloomAlignment: 90,
          difficultyAlignment: 90,
          explanationQuality: 92
        },
        answerAssessment: {
          status: 'correct',
          suggestedCorrectOptionId: 'B',
          explanation: 'Lists are mutable.'
        },
        issues: [],
        summary: 'All issues resolved.',
        uncertainties: []
      })
    }));

    const regenRes = await request(app)
      .post(`/api/questions/${questionId}/regenerate`)
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        revisionId: revision1Id,
        auditReportId: initialAuditReportId,
        requestId: crypto.randomUUID()
      });

    assert.equal(regenRes.status, 201);
    assert.equal(regenRes.body.data.attempt.status, 'completed');
    assert.equal(regenRes.body.data.newRevision.revision_number, 2);
    assert.equal(regenRes.body.data.audit.report.quality_outcome, 'passed');

    const revList = await request(app)
      .get(`/api/questions/${questionId}/revisions`)
      .set('Cookie', cookieA);

    assert.equal(revList.status, 200);
    assert.equal(revList.body.data.revisions.length, 2);
    assert.equal(revList.body.data.activeRevisionId, revision1Id);

    const compareRes = await request(app)
      .get(`/api/questions/${questionId}/revisions/compare`)
      .query({ baseRevisionId: revision1Id, targetRevisionId: regenRes.body.data.newRevision.id })
      .set('Cookie', cookieA);

    assert.equal(compareRes.status, 200);
    assert.ok(compareRes.body.data.comparison.changedFields.includes('questionData'));
    assert.ok(compareRes.body.data.comparison.scoreDelta > 0);
    assert.equal(compareRes.body.data.comparison.resolvedIssues.length, 1);
  });

  await t.test('Critic failure preserves generated questions and supports audit job retry', async () => {
    setGeminiGeneratorOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 90,
      outputTokens: 160,
      latencyMs: 120,
      rawText: JSON.stringify({
        status: 'success',
        assessmentTitle: 'Failure Isolation Quiz',
        questions: [
          {
            type: 'mcq',
            question: 'Which Python collection is immutable?',
            difficulty: 'easy',
            bloomLevel: 'remember',
            topic: 'Collections',
            tags: ['python'],
            options: [
              { id: 'A', text: 'Tuple' },
              { id: 'B', text: 'List' },
              { id: 'C', text: 'Dict' },
              { id: 'D', text: 'Set' }
            ],
            correctOptionId: 'A',
            explanation: 'Tuples are immutable collections in Python.',
            sourceEvidence: [{ quote: 'Tuples are immutable collections in Python.', sectionId: 'section-1' }]
          }
        ],
        warnings: []
      })
    }));

    setGeminiCriticOverride(async () => ({
      ok: false,
      errorCategory: 'timeout',
      message: 'Critic timed out',
      latencyMs: 60000
    }));

    const genRes = await request(app)
      .post('/api/generations')
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA)
      .send({
        documentId: docId,
        requestId: crypto.randomUUID(),
        assessmentTitle: 'Failure Isolation Quiz',
        questionType: 'mcq',
        questionCount: 1,
        difficulty: 'easy',
        bloomLevel: 'remember'
      });

    assert.equal(genRes.status, 201);
    assert.equal(genRes.body.data.batch.status, 'completed');
    assert.equal(genRes.body.data.questions.length, 1);

    const workspaceRes = await request(app).get('/api/audits').set('Cookie', cookieA);
    assert.equal(workspaceRes.status, 200);
    const failedItem = workspaceRes.body.data.items.find((i) => i.latest_job_status === 'failed');
    assert.ok(failedItem);

    setGeminiCriticOverride(async () => ({
      ok: true,
      modelName: 'gemini-2.5-flash',
      inputTokens: 100,
      outputTokens: 130,
      latencyMs: 140,
      rawText: JSON.stringify({
        schemaVersion: '1.0',
        assessment: 'assessed',
        dimensions: { factualCorrectness: 92, answerConsistency: 92, sourceGrounding: 92, clarity: 90, questionTypeQuality: 90, bloomAlignment: 90, difficultyAlignment: 90, explanationQuality: 90 },
        issues: [],
        summary: 'Passed on retry.',
        uncertainties: []
      })
    }));

    const retryRes = await request(app)
      .post(`/api/audit-jobs/${failedItem.latest_job_id}/retry`)
      .set('Cookie', cookieA)
      .set('x-csrf-token', csrfA);

    assert.equal(retryRes.status, 201);
    assert.equal(retryRes.body.data.report.quality_outcome, 'passed');
  });

  await t.test('Cross-tenant authorization rejects User B access to User A audits, revisions, and regeneration', async () => {
    const auditAccess = await request(app).get(`/api/audits/${initialAuditReportId}`).set('Cookie', cookieB);
    assert.equal(auditAccess.status, 404);

    const revAccess = await request(app).get(`/api/questions/${questionId}/revisions`).set('Cookie', cookieB);
    assert.equal(revAccess.status, 404);

    const auditTrigger = await request(app)
      .post(`/api/questions/${questionId}/audits`)
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB)
      .send({ requestId: crypto.randomUUID() });
    assert.equal(auditTrigger.status, 404);

    const regenTrigger = await request(app)
      .post(`/api/questions/${questionId}/regenerate`)
      .set('Cookie', cookieB)
      .set('x-csrf-token', csrfB)
      .send({ revisionId: revision1Id, auditReportId: initialAuditReportId, requestId: crypto.randomUUID() });
    assert.equal(regenTrigger.status, 404);
  });
});
