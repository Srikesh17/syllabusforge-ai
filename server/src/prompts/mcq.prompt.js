export const MCQ_PROMPT_RULES = `Multiple-Choice Question (MCQ) Requirements:
- Set "type": "mcq".
- Provide exactly 4 distinct answer choices with "id" values "A", "B", "C", and "D".
- Provide exactly one "correctOptionId" matching one of "A", "B", "C", or "D".
- Ensure all incorrect choices (distractors) are plausible and reflect common misconceptions, but are unambiguously incorrect.
- Do not use "All of the above" or "None of the above".
- Avoid ambiguous wording, negative stems where possible, and multiple valid answers.
- Explain clearly why the correct answer is right.`;
