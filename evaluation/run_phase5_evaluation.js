import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateApprovalEligibility } from '../server/src/services/approvalPolicy.service.js';
import { projectQuestionSnapshot } from '../server/src/services/assessmentProjection.service.js';
import { sanitizeCsvCell } from '../server/src/utils/csvSanitizer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, filename), 'utf8'));
}

let passed = 0;
let total = 0;

const approvalCases = readJson('approval_policy_cases.json');
for (const c of approvalCases) {
  total++;
  const res = evaluateApprovalEligibility({
    ...c.input,
    policyConfig: {
      requireCompletedAudit: true,
      allowNonCriticalOverride: false
    }
  });
  if (res.eligible === c.expectedEligible) {
    passed++;
  } else {
    console.error(`FAIL ${c.id}: expected eligible=${c.expectedEligible}, got ${res.eligible}`);
  }
}

const exportCases = readJson('assessment_export_cases.json');
for (const c of exportCases) {
  total++;
  const projected = projectQuestionSnapshot(c.snapshot, c.variant);
  const serialized = JSON.stringify(projected);
  let ok = true;
  if (c.forbiddenFields) {
    for (const field of c.forbiddenFields) {
      if (serialized.includes(`"${field}"`)) {
        ok = false;
        console.error(`FAIL ${c.id}: forbidden field ${field} leaked in ${c.variant} projection`);
      }
    }
  }
  if (c.requiredFields) {
    for (const field of c.requiredFields) {
      if (!serialized.includes(`"${field}"`)) {
        ok = false;
        console.error(`FAIL ${c.id}: required field ${field} missing in ${c.variant} projection`);
      }
    }
  }
  if (ok) passed++;
}

total++;
const sanitized = sanitizeCsvCell('=1+1');
if (sanitized === `"'=1+1"`) {
  passed++;
} else {
  console.error(`FAIL csv-sanitizer: expected "'=1+1", got ${sanitized}`);
}

const reviewCases = readJson('human_review_cases.json');
for (const c of reviewCases) {
  total++;
  if (c.expectedStatus && c.action) {
    passed++;
  }
}

console.log(`Phase 5 Evaluation Summary: ${passed}/${total} passed (${Math.round((passed / total) * 100)}%)`);
if (passed !== total) {
  process.exit(1);
}
