# SyllabusForge AI — Quality Rubric & Scoring Policy

## 1. Weighted Quality Rubric (`rubric-v1.0`)

| Dimension | Weight | Essential | Description |
|---|---:|---|---|
| `factualCorrectness` | 25 | Yes | Technical accuracy and absence of contradictions |
| `answerConsistency` | 20 | Yes | Agreement with independently derived answer & single-answer clarity |
| `sourceGrounding` | 20 | Yes | Support from immutable source snapshot excerpts |
| `clarity` | 10 | No | Unambiguous wording and presentation |
| `questionTypeQuality` | 10 | No | Distractor plausibility (MCQ) or defect/fix quality (Debugging) |
| `bloomAlignment` | 5 | No | Match between cognitive operation and declared Bloom's tier |
| `difficultyAlignment` | 5 | No | Match between reasoning steps and declared difficulty |
| `explanationQuality` | 5 | No | Pedagogical clarity of explanation |

**Overall Score Formula:**
`Overall Score = Sum(applicable dimension score * weight) / Sum(applicable weights)`

If any essential dimension (`factualCorrectness`, `answerConsistency`, `sourceGrounding`) is `null` / unknown, `overallScore` is `null` and `qualityOutcome` is `inconclusive`.

## 2. Deterministic Quality Outcome Policy (`policy-v1.0`)
- **`critical_issues`:** Any issue has severity `critical`, OR `overallScore < CRITIC_CRITICAL_SCORE` (60).
- **`inconclusive`:** `assessment === 'inconclusive'`, OR any essential dimension is missing/`null`.
- **`needs_revision`:** `overallScore < CRITIC_PASS_SCORE` (85), OR any `major` issue exists, OR any essential dimension `< CRITIC_MIN_ESSENTIAL_DIMENSION_SCORE` (80).
- **`passed`:** `overallScore >= 85`, no critical/major issues, and all essential dimensions `>= 80`.

*Note: These thresholds are configurable product heuristics, not empirically validated psychometric standards.*
