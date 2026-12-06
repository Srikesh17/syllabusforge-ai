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
    .send({ fullName: 'Assessment Author', email, password: 'Password123!' });
  const csrf = signupRes.body.data.csrfToken || extractCookie(signupRes, 'sf_csrf');
  const cookieHeader = (signupRes.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  return { csrf, cookieHeader };
}

test('Phase 5: Assessment publishing, student/educator isolation, PDF/CSV/JSON exports, and CSV sanitization', async () => {
  setupTestDatabase();
  const app = createApp();
  const auth = await createAuthenticatedUser(app, 'author@example.com');

  setBypassProviderConfigCheck(true);
  setBypassAuditProviderCheck(true);

  setGeminiGeneratorOverride(async () => ({
    ok: true,
    modelName: 'gemini-2.5-flash',
    inputTokens: 100,
    outputTokens: 150,
    latencyMs: 120,
    rawText: JSON.stringify({
      status: 'success',
      assessmentTitle: 'Midterm Algorithms',
      questions: [
        {
          type: 'mcq',
          question: '=SUM(A1:A2) What is the time complexity of binary search?',
          difficulty: 'medium',
          bloomLevel: 'understand',
          topic: 'Searching',
          tags: ['binary-search'],
          options: [
            { id: 'A', text: 'O(log n)' },
            { id: 'B', text: 'O(n)' },
            { id: 'C', text: 'O(n^2)' },
            { id: 'D', text: 'O(1)' }
          ],
          correctOptionId: 'A',
          explanation: 'Binary search halves the search space each iteration.',
          sourceEvidence: [{ quote: 'Binary search runs in O(log n) time on sorted arrays.', sectionId: 'section-1' }]
        }
      ],
      warnings: []
    })
  }));

  setGeminiCriticOverride(async () => ({
    ok: true,
    modelName: 'gemini-2.5-flash',
    inputTokens: 60,
    outputTokens: 90,
    latencyMs: 100,
    rawText: JSON.stringify({
      schemaVersion: '1.0',
      assessment: 'assessed',
      dimensions: {
        factualCorrectness: 95,
        answerConsistency: 95,
        sourceGrounding: 95,
        clarity: 95,
        questionTypeQuality: 90,
        bloomAlignment: 95,
        difficultyAlignment: 95,
        explanationQuality: 95
      },
      answerAssessment: {
        status: 'correct',
        suggestedCorrectOptionId: 'A',
        explanation: 'Correct.'
      },
      issues: [],
      summary: 'High quality.',
      uncertainties: []
    })
  }));

  const docRes = await request(app)
    .post('/api/documents')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      title: 'Algorithms',
      subject: 'CS',
      topic: 'Searching',
      status: 'ready',
      content: 'Binary search runs in O(log n) time on sorted arrays.'
    });

  const genRes = await request(app)
    .post('/api/generations')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      documentId: docRes.body.data.id,
      assessmentTitle: 'Midterm Algorithms',
      questionType: 'mcq',
      questionCount: 1,
      difficulty: 'medium',
      bloomLevel: 'understand',
      requestId: crypto.randomUUID()
    });

  assert.equal(genRes.status, 201, JSON.stringify(genRes.body));
  const q = genRes.body.data.questions[0];
  assert.ok(q, JSON.stringify(genRes.body));

  const assessmentRes = await request(app)
    .post('/api/assessments')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      title: 'CS 201 Midterm',
      subject: 'Algorithms',
      targetAudience: 'Undergraduate',
      instructions: 'Answer all questions.'
    });
  assert.equal(assessmentRes.status, 201);
  const assessmentId = assessmentRes.body.data.assessment.id;

  const unapprovedPut = await request(app)
    .put(`/api/assessments/${assessmentId}/items`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ items: [{ questionId: q.id, marks: 5 }] });
  assert.equal(unapprovedPut.status, 422);

  const approveRes = await request(app)
    .post(`/api/reviews/${q.id}/approve`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ notes: 'Approved for midterm' });
  assert.equal(approveRes.status, 200);

  const approvedPut = await request(app)
    .put(`/api/assessments/${assessmentId}/items`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ items: [{ questionId: q.id, marks: 5 }] });
  assert.equal(approvedPut.status, 200);
  assert.equal(approvedPut.body.data.summary.totalMarks, 5);

  const publishRes = await request(app)
    .post(`/api/assessments/${assessmentId}/publish`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf);
  assert.equal(publishRes.status, 201);
  const versionId = publishRes.body.data.version.id;

  const studentPreview = await request(app)
    .get(`/api/assessment-versions/${versionId}/preview?variant=student`)
    .set('Cookie', auth.cookieHeader);
  assert.equal(studentPreview.status, 200);
  const studentItem = studentPreview.body.data.preview.items[0];
  assert.equal(studentItem.questionData.correctOptionId, undefined);
  assert.equal(studentItem.explanation, undefined);

  const educatorPreview = await request(app)
    .get(`/api/assessment-versions/${versionId}/preview?variant=educator`)
    .set('Cookie', auth.cookieHeader);
  assert.equal(educatorPreview.status, 200);
  assert.equal(educatorPreview.body.data.preview.items[0].questionData.correctOptionId, 'A');

  const pdfRes = await request(app)
    .post(`/api/assessment-versions/${versionId}/export`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .buffer(true)
    .parse((res, cb) => {
      const data = [];
      res.on('data', (chunk) => data.push(chunk));
      res.on('end', () => cb(null, Buffer.concat(data)));
    })
    .send({ format: 'pdf', variant: 'student' });
  assert.equal(pdfRes.status, 200);
  assert.ok(pdfRes.headers['content-type'].includes('application/pdf'));
  assert.equal(pdfRes.body.subarray(0, 4).toString('utf8'), '%PDF');

  const csvRes = await request(app)
    .post(`/api/assessment-versions/${versionId}/export`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ format: 'csv', variant: 'student' });
  assert.equal(csvRes.status, 200);
  assert.ok(csvRes.text.includes("'=SUM(A1:A2)"));
  assert.ok(!csvRes.text.includes('Binary search halves the search space'));

  const jsonRes = await request(app)
    .post(`/api/assessment-versions/${versionId}/export`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ format: 'json', variant: 'educator' });
  assert.equal(jsonRes.status, 200);
  const parsedJson = JSON.parse(jsonRes.text);
  assert.equal(parsedJson.variant, 'educator');
  assert.equal(parsedJson.items[0].questionData.correctOptionId, 'A');

  const historyRes = await request(app)
    .get('/api/exports')
    .set('Cookie', auth.cookieHeader);
  assert.equal(historyRes.status, 200);
  assert.equal(historyRes.body.data.exports.length, 3);

  clearGeminiGeneratorOverride();
  clearGeminiCriticOverride();
  setBypassProviderConfigCheck(false);
  setBypassAuditProviderCheck(false);
});
