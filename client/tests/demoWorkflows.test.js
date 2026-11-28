import test from 'node:test';
import assert from 'node:assert/strict';

import { INITIAL_QUESTIONS, SAMPLE_NOTE_TEMPLATES } from '../src/data/mockAssessments.js';
import { MOCK_AUDIT_REPORTS } from '../src/data/mockAuditReports.js';
import { authService, DEMO_SME_USER } from '../src/services/authService.js';
import { assessmentService } from '../src/services/assessmentService.js';

test('Assessment Dataset Integrity', () => {
  assert.ok(INITIAL_QUESTIONS.length >= 10);

  for (const q of INITIAL_QUESTIONS) {
    assert.ok(q.id);
    assert.ok(q.title);
    assert.ok(q.question);
    assert.ok(Array.isArray(q.options) && q.options.length === 4);
    assert.ok(['A', 'B', 'C', 'D'].includes(q.answer));
    assert.ok(q.explanation);
    assert.ok(['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'].includes(q.bloomLevel));
    assert.ok(['Easy', 'Medium', 'Hard'].includes(q.difficulty));
    assert.ok(q.sourceEvidence);
  }
});

test('Audit Report 5-Dimension Scoring Verification', () => {
  const reportKeys = Object.keys(MOCK_AUDIT_REPORTS);
  assert.ok(reportKeys.length >= 8);

  const requiredDimensions = [
    'answerConsistency',
    'sourceGrounding',
    'distractorQuality',
    'questionClarity',
    'bloomAlignment'
  ];

  for (const qId of reportKeys) {
    const report = MOCK_AUDIT_REPORTS[qId];
    assert.ok(report.overallScore >= 0 && report.overallScore <= 100);
    assert.ok(report.dimensions);

    for (const dim of requiredDimensions) {
      assert.ok(report.dimensions[dim]);
      assert.ok(report.dimensions[dim].score >= 0 && report.dimensions[dim].score <= 100);
      assert.ok(['Passed', 'Warning', 'Failed'].includes(report.dimensions[dim].status));
      assert.ok(report.dimensions[dim].details);
    }
  }
});

test('Authentication Honest Demo Service Contract', async () => {
  const demoResult = await authService.loginAsDemo();
  assert.equal(demoResult.success, true);
  assert.equal(demoResult.user.id, DEMO_SME_USER.id);
  assert.equal(demoResult.user.isDemo, true);

  const formResult = await authService.mockAuthenticate('user@test.com', 'secret123');
  assert.equal(formResult.success, false);
  assert.equal(formResult.isDemoNotice, true);
  assert.match(formResult.message, /credentials/i);
});

test('Assessment Service Local Workflow Mutations', async () => {
  const initial = await assessmentService.fetchQuestions();
  assert.ok(initial.length > 0);

  const updated = await assessmentService.updateQuestionStatus('q-101', 'Approved');
  const target = updated.find((q) => q.id === 'q-101');
  assert.equal(target.status, 'Approved');

  const report = await assessmentService.fetchAuditReport('q-101');
  assert.ok(report);
  assert.equal(report.questionId, 'q-101');
});

test('Sample Curriculum Note Templates Available', () => {
  assert.ok(SAMPLE_NOTE_TEMPLATES.python);
  assert.ok(SAMPLE_NOTE_TEMPLATES.javascript);
  assert.ok(SAMPLE_NOTE_TEMPLATES.sql);
  assert.ok(SAMPLE_NOTE_TEMPLATES.dsa);
  assert.ok(SAMPLE_NOTE_TEMPLATES.os);
});
