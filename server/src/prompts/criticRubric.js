export const CRITIC_RUBRIC_PROMPT = `Evaluation Rubric (Score each applicable dimension 0-100, or null if genuinely unknown/not_applicable, and set dimensionStates accordingly):
1. factualCorrectness (Weight 25): Are the question, declared answer, and explanation technically accurate and free of contradictions?
2. answerConsistency (Weight 20): Does your independently derived answer match the declared answer? Is there only one valid answer? Does the explanation support it?
3. sourceGrounding (Weight 20): Are the question, answer, and explanation genuinely supported by the cited source excerpts in <SOURCE_CONTENT>?
4. clarity (Weight 10): Is the question wording unambiguous, clear, and free of unintended clues?
5. questionTypeQuality (Weight 10): For MCQs, are distractors plausible and distinct? For debugging, is the defect realistic and the fix minimal and accurate?
6. bloomAlignment (Weight 5): Does the cognitive operation required to answer match the declared Bloom's Taxonomy level?
7. difficultyAlignment (Weight 5): Does the reasoning complexity match the declared difficulty tier?
8. explanationQuality (Weight 5): Does the explanation clearly teach why the answer is correct?

Severity Guidelines:
- critical: Incorrect declared answer, multiple valid answers, no correct answer, major factual contradiction, fabricated evidence, or materially broken code correction.
- major: Ambiguous wording, unsupported explanation, weak/trivial distractors, incorrect bug identification, or significant cognitive misalignment.
- minor: Minor phrasing, formatting, or stylistic improvements.`;
