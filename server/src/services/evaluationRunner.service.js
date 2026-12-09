import { evaluationConfig } from '../config/evaluation.js';
import { isGeminiConfigured } from '../config/gemini.js';
import { generateStructuredAssessment, generateStructuredAudit } from './gemini.service.js';
import { evaluateAgainstReference } from './referenceEvaluator.service.js';
import { evaluateCriticFindings } from './criticEvaluator.service.js';
import * as evaluationRepository from '../repositories/evaluation.repository.js';
import { recordModelUsage } from './modelCost.service.js';

const activeRunCancellations = new Set();

export function requestRunCancellation(runId) {
  activeRunCancellations.add(runId);
}

export async function executeEvaluationRunAsync(run, cases, userId) {
  let completed = 0;
  let failed = 0;

  try {
    for (const evalCase of cases) {
      if (activeRunCancellations.has(run.id)) {
        await evaluationRepository.updateEvaluationRunStatus(run.id, {
          status: 'cancelled',
          completedCaseCount: completed,
          failedCaseCount: failed,
          completedAt: new Date().toISOString()
        });
        activeRunCancellations.delete(run.id);
        return;
      }

      const startMs = Date.now();
      try {
        if (run.evaluation_mode === 'critic_benchmark') {
          let criticData = null;
          let usage = null;
          if (isGeminiConfigured()) {
            const resp = await generateStructuredAudit({
              systemInstruction: 'Evaluate the question against the source material and return JSON.',
              userPrompt: JSON.stringify({
                source: evalCase.source_snapshot,
                task: evalCase.task_specification
              })
            });
            criticData = JSON.parse(resp.rawText);
            usage = { inputTokens: resp.inputTokens, outputTokens: resp.outputTokens };
          } else {
            criticData = { issues: evalCase.task_specification?.mockPredictedIssues || [] };
          }

          const criticEval = evaluateCriticFindings(evalCase.expected_outcome, criticData);
          await evaluationRepository.upsertEvaluationResult({
            evaluationRunId: run.id,
            evaluationCaseId: evalCase.id,
            evaluationVariant: 'critic',
            criticFindings: { ...criticData, metrics: criticEval },
            latencyMs: Date.now() - startMs,
            tokenUsage: usage,
            status: 'completed'
          });
          completed++;
        } else {
          let genData = null;
          let usage = null;
          if (isGeminiConfigured()) {
            const resp = await generateStructuredAssessment({
              systemInstruction: 'Generate structured assessment JSON grounded in the source.',
              userPrompt: JSON.stringify({
                source: evalCase.source_snapshot,
                task: evalCase.task_specification
              })
            });
            genData = JSON.parse(resp.rawText);
            usage = { inputTokens: resp.inputTokens, outputTokens: resp.outputTokens };
          } else {
            genData = evalCase.task_specification?.mockGeneratedOutput || { questions: [] };
          }

          const sourceText = evalCase.source_snapshot?.content || '';
          const refEval = evaluateAgainstReference(genData, evalCase.expected_outcome, sourceText);

          if (run.evaluation_mode === 'generator_only' || run.evaluation_mode === 'paired_comparison') {
            await evaluationRepository.upsertEvaluationResult({
              evaluationRunId: run.id,
              evaluationCaseId: evalCase.id,
              evaluationVariant: 'generator_only',
              generatedContent: genData,
              deterministicResults: refEval,
              referenceEvaluation: { referenceMatch: refEval.referenceMatch },
              latencyMs: Date.now() - startMs,
              tokenUsage: usage,
              status: 'completed'
            });
          }

          if (run.evaluation_mode === 'generator_critic' || run.evaluation_mode === 'paired_comparison') {
            await evaluationRepository.upsertEvaluationResult({
              evaluationRunId: run.id,
              evaluationCaseId: evalCase.id,
              evaluationVariant: 'generator_critic',
              generatedContent: genData,
              deterministicResults: refEval,
              criticFindings: { evaluated: true },
              referenceEvaluation: { referenceMatch: refEval.referenceMatch },
              latencyMs: Date.now() - startMs,
              tokenUsage: usage,
              status: 'completed'
            });
          }

          if (usage) {
            await recordModelUsage({
              requestId: `eval:${run.id}:${evalCase.id}`,
              userId,
              operationType: 'evaluation',
              modelName: run.model_configuration?.modelName || 'gemini-2.5-flash',
              evaluationRunId: run.id,
              inputTokens: usage.inputTokens,
              outputTokens: usage.outputTokens,
              latencyMs: Date.now() - startMs,
              status: 'succeeded'
            });
          }

          completed++;
        }
      } catch (err) {
        failed++;
        await evaluationRepository.upsertEvaluationResult({
          evaluationRunId: run.id,
          evaluationCaseId: evalCase.id,
          evaluationVariant: run.evaluation_mode === 'critic_benchmark' ? 'critic' : 'generator_only',
          latencyMs: Date.now() - startMs,
          status: 'failed',
          errorCategory: err.code || 'evaluation_error'
        });
      }

      await evaluationRepository.updateEvaluationRunStatus(run.id, {
        status: 'running',
        completedCaseCount: completed,
        failedCaseCount: failed
      });

      if (completed + failed >= evaluationConfig.maxCases) break;
    }

    const finalStatus =
      failed === 0 ? 'completed' : completed > 0 ? 'partially_completed' : 'failed';
    await evaluationRepository.updateEvaluationRunStatus(run.id, {
      status: finalStatus,
      completedCaseCount: completed,
      failedCaseCount: failed,
      completedAt: new Date().toISOString()
    });
  } catch {
    await evaluationRepository.updateEvaluationRunStatus(run.id, {
      status: 'failed',
      completedCaseCount: completed,
      failedCaseCount: failed,
      completedAt: new Date().toISOString()
    });
  }
}
