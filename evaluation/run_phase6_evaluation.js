import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchIssuesOneToOne } from '../server/src/utils/confusionMatrix.js';
import { safeRate, computeMedian } from '../server/src/utils/metricCalculations.js';
import { calculateEstimatedCost } from '../server/src/config/modelPricing.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'datasets', 'golden_assessments.json'), 'utf8'));

let passed = 0;
let total = 0;

total++;
if (Array.isArray(golden.cases) && golden.cases.length >= 40) {
  passed++;
} else {
  console.error(`FAIL golden dataset count: ${golden.cases?.length}`);
}

total++;
const matrix = matchIssuesOneToOne(
  [{ category: 'incorrect_answer', severity: 'critical', field: 'correctOptionId' }],
  [
    { category: 'incorrect_answer', severity: 'critical', field: 'correctOptionId' },
    { category: 'incorrect_answer', severity: 'critical', field: 'correctOptionId' }
  ]
);
if (matrix.truePositives === 1 && matrix.falsePositives === 1 && matrix.falseNegatives === 0) {
  passed++;
} else {
  console.error('FAIL confusionMatrix one-to-one matching', matrix);
}

total++;
if (safeRate(0, 0) === null && safeRate(3, 4) === 75) {
  passed++;
} else {
  console.error('FAIL safeRate denominator handling');
}

total++;
if (computeMedian([10, 30, 20]) === 20 && computeMedian([]) === null) {
  passed++;
} else {
  console.error('FAIL computeMedian');
}

total++;
const noPrice = calculateEstimatedCost({ inputTokens: 1000, outputTokens: 500, pricingRow: null });
if (noPrice.estimatedCost === null) {
  passed++;
} else {
  console.error('FAIL missing pricing must return null cost');
}

console.log(`Phase 6 Evaluation Summary: ${passed}/${total} passed (${Math.round((passed / total) * 100)}%)`);
if (passed !== total) {
  process.exit(1);
}
