export const DEBUGGING_PROMPT_RULES = `Debugging Question Requirements:
- Set "type": "debugging".
- Use the requested programming language ("python", "javascript", or "sql").
- Provide "buggyCode": a concise, self-contained code snippet containing an intentional, realistic educational defect relevant to the source material.
- Provide "expectedBehavior": a clear description of what the code is intended to accomplish.
- Provide "bugDescription": a precise explanation of the defect in the code.
- Provide "correctedCode": the fixed code snippet resolving the defect.
- Provide "explanation": a clear pedagogical explanation of the root cause and why the correction fixes it.`;
