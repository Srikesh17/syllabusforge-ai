export const MCQ_CRITIC_RULES = `MCQ-Specific Audit Checks:
- Independently solve the question from the source material and identify the best option in answerAssessment.suggestedCorrectOptionId.
- Verify that exactly one of A, B, C, D is unambiguously correct.
- Flag if multiple options could be valid ("multiple_correct_answers", critical) or if none is valid ("no_correct_answer", critical).
- Evaluate whether distractors are plausible misconceptions rather than obviously irrelevant or duplicated ("weak_distractors", "duplicate_options").
- Check for answer-length clues or unintended grammatical hints.`;
