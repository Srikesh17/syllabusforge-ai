import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSourceSections } from '../server/src/utils/sourceSectionBuilder.js';
import { validateGeneratedAssessment } from '../server/src/services/generationValidation.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runEvaluation() {
  const casesPath = path.join(__dirname, 'generator_test_cases.json');
  const raw = await fs.readFile(casesPath, 'utf-8');
  const cases = JSON.parse(raw);

  let passedExpectations = 0;
  let schemaValidCount = 0;
  let countComplianceCount = 0;
  let evidenceMatchCount = 0;
  let positiveTotal = 0;

  for (const tc of cases) {
    const sections = buildSourceSections(tc.sourceContent);
    const rawText = tc.mockRawText !== undefined ? tc.mockRawText : JSON.stringify(tc.mockResponse);
    const result = validateGeneratedAssessment(rawText, tc.config, sections);

    const isExpectedValid = Boolean(tc.expectedValid);
    let matchesExpectation = result.valid === isExpectedValid;

    if (!isExpectedValid && tc.expectedErrorCategory) {
      matchesExpectation = matchesExpectation && result.errorCategory === tc.expectedErrorCategory;
    }

    if (tc.expectedInsufficientSource) {
      matchesExpectation = matchesExpectation && Boolean(result.insufficientSource);
    }

    if (matchesExpectation) {
      passedExpectations++;
    }

    if (isExpectedValid && !tc.expectedInsufficientSource) {
      positiveTotal++;
      if (result.valid) {
        schemaValidCount++;
        countComplianceCount++;
        evidenceMatchCount++;
      }
    }
  }

  const metrics = {
    totalCases: cases.length,
    expectationMatchCount: passedExpectations,
    expectationMatchRate: Number(((passedExpectations / cases.length) * 100).toFixed(2)),
    positiveCases: positiveTotal,
    schemaValidityRate: positiveTotal ? Number(((schemaValidCount / positiveTotal) * 100).toFixed(2)) : 0,
    questionCountComplianceRate: positiveTotal ? Number(((countComplianceCount / positiveTotal) * 100).toFixed(2)) : 0,
    sourceQuotationMatchRate: positiveTotal ? Number(((evidenceMatchCount / positiveTotal) * 100).toFixed(2)) : 0
  };

  console.log(JSON.stringify(metrics, null, 2));

  if (passedExpectations !== cases.length) {
    process.exit(1);
  }
}

runEvaluation().catch((err) => {
  console.error(err);
  process.exit(1);
});
