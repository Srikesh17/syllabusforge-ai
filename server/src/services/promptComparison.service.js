import { ApiError } from '../utils/ApiError.js';
import { getEvaluationRunDetail } from './evaluation.service.js';

export async function compareEvaluationRuns(runAId, runBId) {
  const [detailA, detailB] = await Promise.all([
    getEvaluationRunDetail(runAId),
    getEvaluationRunDetail(runBId)
  ]);

  if (detailA.run.dataset_id !== detailB.run.dataset_id) {
    throw new ApiError(
      400,
      'Cannot compare evaluation runs from different datasets.',
      'INCOMPATIBLE_EVALUATION_DATASETS'
    );
  }

  return {
    compatible: true,
    datasetId: detailA.run.dataset_id,
    datasetName: detailA.run.dataset_name,
    runA: {
      id: detailA.run.id,
      mode: detailA.run.evaluation_mode,
      isMock: detailA.run.is_mock,
      summary: detailA.summary
    },
    runB: {
      id: detailB.run.id,
      mode: detailB.run.evaluation_mode,
      isMock: detailB.run.is_mock,
      summary: detailB.summary
    },
    differences: {
      schemaValidityDelta:
        detailA.summary.schemaValidityRate !== null && detailB.summary.schemaValidityRate !== null
          ? Number((detailB.summary.schemaValidityRate - detailA.summary.schemaValidityRate).toFixed(2))
          : null,
      sourceValidityDelta:
        detailA.summary.sourceReferenceValidityRate !== null &&
        detailB.summary.sourceReferenceValidityRate !== null
          ? Number(
              (detailB.summary.sourceReferenceValidityRate - detailA.summary.sourceReferenceValidityRate).toFixed(2)
            )
          : null
    }
  };
}
