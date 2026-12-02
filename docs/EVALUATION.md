# SyllabusForge AI — Generator Evaluation Methodology

## 1. Evaluation Dataset

The evaluation suite in `evaluation/generator_test_cases.json` contains **24 representative cases** covering:
- **Domains:** Python collections & functions, JavaScript scope & async, SQL joins & aggregation, database normalization, operating systems, computer networking, OOP, data structures, and algorithms.
- **Adversarial & Edge Cases:** Insufficient source material, malformed JSON, missing fields, duplicate options, invalid `correctOptionId`, fabricated source quotes, invalid `sectionId` references, wrong question counts, duplicate questions, language mismatch, mixed distribution mismatch, and prompt injection inside lecture notes.

---

## 2. Automated Structural & Grounding Metrics

Running `node evaluation/run_evaluation.js` measures:
- **Expectation Match Rate:** Percentage of normal and adversarial cases handled as expected.
- **Schema Validity Rate:** Percentage of valid cases passing Zod discriminated-union validation.
- **Question Count Compliance Rate:** Exact match against requested count and mixed type distribution.
- **Source Quotation Match Rate:** Exact verbatim quote match against referenced `sectionId`.

*Note: Structural and grounding checks do not measure semantic factual accuracy.*

---

## 3. Human-Reviewed Pedagogical Rubric

For live Gemini outputs, educators and SMEs evaluate:
1. **Factual Correctness:** Is the declared answer unambiguously true?
2. **Educational Relevance:** Does the question test a meaningful concept from the syllabus?
3. **Distractor Quality:** Are incorrect MCQ options plausible misconceptions?
4. **Debugging Correctness:** Does `correctedCode` genuinely resolve `bugDescription`?
5. **Bloom's Taxonomy Alignment:** Does the cognitive demand match the selected tier?
