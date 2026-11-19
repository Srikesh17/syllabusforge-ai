import test from 'node:test';
import assert from 'node:assert/strict';

import { INITIAL_QUESTIONS, SAMPLE_NOTE_TEMPLATES } from '../src/data/mockAssessments.js';
import { MOCK_AUDIT_REPORTS } from '../src/data/mockAuditReports.js';
import { authService, DEMO_SME_USER } from '../src/services/authService.js';
import { assessmentService } from '../src/services/assessmentService.js';

test('Assessment Dataset Integrity', (t) => {
  assert.ok(INITIAL_QUESTIONS.length >= 10, 'Should provide at least 10 realistic assessment questions');

  for (const q of INITIAL_QUESTIONS) {
    assert.ok(q.id, 'Question must have an id');
    assert.ok(q.title, 'Question must have a title');
    assert.ok(q.question, 'Question must have a question stem');
    assert.ok(Array.isArray(q.options) && q.options.length === 4, 'Question must have exactly 4 options');
    assert.ok(['A', 'B', 'C', 'D'].includes(q.answer), `Answer key ${q.answer} must be valid A/B/C/D`);
    assert.ok(q.explanation, 'Question must provide an explanation');
    assert.ok(['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'].includes(q.bloomLevel), 'Must have valid Bloom level');
    assert.ok(['Easy', 'Medium', 'Hard'].includes(q.difficulty), 'Must have valid difficulty');
    assert.ok(q.sourceEvidence, 'Must provide source syllabus grounding');
  }
});

test('Audit Report 5-Dimension Scoring Verification', (t) => {
  const reportKeys = Object.keys(MOCK_AUDIT_REPORTS);
  assert.ok(reportKeys.length >= 8, 'Should have diagnostic reports for seed questions');

  const requiredDimensions = [
    'answerConsistency',
    'sourceGrounding',
    'distractorQuality',
    'questionClarity',
    'bloomAlignment'
  ];

  for (const qId of reportKeys) {
    const report = MOCK_AUDIT_REPORTS[qId];
    assert.ok(report.overallScore >= 0 && report.overallScore <= 100, 'Overall score must be 0-100');
    assert.ok(report.dimensions, 'Report must contain dimensions');

    for (const dim of requiredDimensions) {
      assert.ok(report.dimensions[dim], `Missing dimension ${dim} in report ${qId}`);
      assert.ok(
        report.dimensions[dim].score >= 0 && report.dimensions[dim].score <= 100,
        `${dim} score must be between 0 and 100`
      );
      assert.ok(
        ['Passed', 'Warning', 'Failed'].includes(report.dimensions[dim].status),
        `${dim} status must be Passed, Warning, or Failed`
      );
      assert.ok(report.dimensions[dim].details, `${dim} must have diagnostic explanation`);
    }
  }
});

test('Authentication Honest Demo Service Contract', async (t) => {
  // Demo Login
  const demoResult = await authService.loginAsDemo();
  assert.equal(demoResult.success, true);
  assert.equal(demoResult.user.id, DEMO_SME_USER.id);
  assert.equal(demoResult.user.isDemo, true);

  // Form submit honest notice test
  const formResult = await authService.mockAuthenticate('user@test.com', 'secret123');
  assert.equal(formResult.success, false);
  assert.equal(formResult.isDemoNotice, true);
  assert.match(formResult.message, /Phase 2/i);
});

test('Assessment Service Local Workflow Mutations', async (t) => {
  const initial = await assessmentService.fetchQuestions();
  assert.ok(initial.length > 0);

  // Update status test
  const updated = await assessmentService.updateQuestionStatus('q-101', 'Approved');
  const target = updated.find(q => q.id === 'q-101');
  assert.equal(target.status, 'Approved');

  // Audit report fetch test
  const report = await assessmentService.fetchAuditReport('q-101');
  assert.ok(report);
  assert.equal(report.questionId, 'q-101');
});

test('Sample Curriculum Note Templates Available', (t) => {
  assert.ok(SAMPLE_NOTE_TEMPLATES.python, 'Python notes available');
  assert.ok(SAMPLE_NOTE_TEMPLATES.javascript, 'JavaScript notes available');
  assert.ok(SAMPLE_NOTE_TEMPLATES.sql, 'SQL notes available');
  assert.ok(SAMPLE_NOTE_TEMPLATES.dsa, 'DSA notes available');
  assert.ok(SAMPLE_NOTE_TEMPLATES.os, 'OS notes available');
});
