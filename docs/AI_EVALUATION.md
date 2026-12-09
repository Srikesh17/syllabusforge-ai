# AI Evaluation & Prompt Performance

## Golden Dataset

`evaluation/datasets/golden_assessments.json` contains 40 cases spanning Python, JavaScript, OOP, Data Structures, Algorithms, SQL, DBMS, Operating Systems, Networking, and Web Development.

## Evaluation Modes

1. `generator_only` — Evaluates Generator output with deterministic validation and reference matching.
2. `generator_critic` — Evaluates Generator + Critic pipeline.
3. `paired_comparison` — Runs both variants on identical source snapshots and task specifications.
4. `critic_benchmark` — Computes 1-to-1 matched precision, recall, F1, and critical issue recall via `server/src/utils/confusionMatrix.js`.
