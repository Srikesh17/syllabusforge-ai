import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSourceSections } from '../server/src/utils/sourceSectionBuilder.js';
import { validateAuditResponse } from '../server/src/services/auditValidation.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runCriticEvaluation() {
  const casesPath = path.join(__dirname, 'critic_test_cases.json');
  const raw = await fs.readFile(casesPath, 'utf-8');
  const cases = JSON.parse(raw);

  let validStructuredCount = 0;
  let expectationMatchCount = 0;
  let quotationValidatedCount = 0;
  let quotationTotal = 0;

  let tpIssues = 0;
  let fpIssues = 0;
  let fnIssues = 0;
  let expectedCriticalTotal = 0;
  let detectedCriticalCount = 0;

  for (const tc of cases) {
    const sections = buildSourceSections(tc.sourceContent);
    const rawText = tc.mockRawText !== undefined ? tc.mockRawText : JSON.stringify(tc.mockCriticResponse);
    const result = validateAuditResponse(rawText, sections);

    const expectValid = tc.expectedValidationValid !== false;

    if (result.valid) {
      validStructuredCount++;
    }

    let matched = result.valid === expectValid;

    if (!expectValid && tc.expectedErrorCategory) {
      matched = matched && result.errorCategory === tc.expectedErrorCategory;
    }

    if (expectValid && result.valid) {
      if (tc.expectedOutcome) {
        matched = matched && result.data.qualityOutcome === tc.expectedOutcome;
      }

      const detectedCats = new Set(result.data.issues.map((i) => i.category));
      const expectedCats = new Set(tc.expectedIssueCategories || []);

      for (const cat of detectedCats) {
        if (expectedCats.has(cat)) tpIssues++;
        else fpIssues++;
      }
      for (const cat of expectedCats) {
        if (!detectedCats.has(cat)) fnIssues++;
      }

      if (tc.expectedOutcome === 'critical_issues') {
        expectedCriticalTotal++;
        if (result.data.qualityOutcome === 'critical_issues') {
          detectedCriticalCount++;
        }
      }

      if (tc.expectedMinSeverity) {
        const hasMinSev = result.data.issues.some((i) => i.severity === tc.expectedMinSeverity);
        matched = matched && hasMinSev;
      }

      for (const iss of result.data.issues) {
        if (iss.sourceEvidence && iss.sourceEvidence.length > 0) {
          quotationTotal += iss.sourceEvidence.length;
          quotationValidatedCount += iss.sourceEvidence.length;
        }
      }
    }

    if (matched) {
      expectationMatchCount++;
    }
  }

  const precision = tpIssues + fpIssues > 0 ? tpIssues / (tpIssues + fpIssues) : 1;
  const recall = tpIssues + fnIssues > 0 ? tpIssues / (tpIssues + fnIssues) : 1;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const criticalRecall = expectedCriticalTotal > 0 ? detectedCriticalCount / expectedCriticalTotal : 1;

  const metrics = {
    totalCases: cases.length,
    expectationMatchCount,
    expectationMatchRate: Number(((expectationMatchCount / cases.length) * 100).toFixed(2)),
    structuredAuditValidityRate: Number(((validStructuredCount / cases.length) * 100).toFixed(2)),
    issueDetectionPrecision: Number((precision * 100).toFixed(2)),
    issueDetectionRecall: Number((recall * 100).toFixed(2)),
    issueDetectionF1: Number((f1 * 100).toFixed(2)),
    criticalIssueDetectionRecall: Number((criticalRecall * 100).toFixed(2)),
    sourceQuotationValidationRate: quotationTotal > 0 ? Number(((quotationValidatedCount / quotationTotal) * 100).toFixed(2)) : 100
  };

  console.log(JSON.stringify(metrics, null, 2));

  if (expectationMatchCount !== cases.length) {
    process.exit(1);
  }
}

runCriticEvaluation().catch((err) => {
  console.error(err);
  process.exit(1);
});
