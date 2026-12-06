export const DEBUGGING_CRITIC_RULES = `Debugging-Specific Audit Checks:
- Inspect buggyCode, expectedBehavior, bugDescription, and correctedCode carefully using static code reasoning (do not claim runtime execution).
- Verify the programming language matches the question and source.
- Check whether buggyCode actually contains the defect described in bugDescription.
- Check whether correctedCode genuinely resolves the defect without introducing new syntax errors, logic errors, or unrelated behavior changes.
- Flag materially wrong fixes as "incorrect_code_correction" (critical) or broken syntax as "invalid_code" (critical).`;
