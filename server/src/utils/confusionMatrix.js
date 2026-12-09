export function matchIssuesOneToOne(expectedIssues = [], predictedIssues = []) {
  const matchedPredictedIndices = new Set();
  let truePositives = 0;
  let falseNegatives = 0;

  for (const exp of expectedIssues) {
    let matchedIdx = -1;
    for (let i = 0; i < predictedIssues.length; i++) {
      if (matchedPredictedIndices.has(i)) continue;
      const pred = predictedIssues[i];
      const categoryMatch = pred.category === exp.category;
      const fieldMatch = !exp.field || !pred.field || pred.field === exp.field;
      const severityMatch =
        !exp.severity ||
        pred.severity === exp.severity ||
        (exp.severity === 'critical' && pred.severity === 'major');
      if (categoryMatch && fieldMatch && severityMatch) {
        matchedIdx = i;
        break;
      }
    }
    if (matchedIdx !== -1) {
      matchedPredictedIndices.add(matchedIdx);
      truePositives++;
    } else {
      falseNegatives++;
    }
  }

  const falsePositives = predictedIssues.length - matchedPredictedIndices.size;

  const precision =
    truePositives + falsePositives > 0
      ? Number((truePositives / (truePositives + falsePositives)).toFixed(4))
      : null;
  const recall =
    truePositives + falseNegatives > 0
      ? Number((truePositives / (truePositives + falseNegatives)).toFixed(4))
      : null;
  const f1 =
    precision !== null && recall !== null && precision + recall > 0
      ? Number(((2 * precision * recall) / (precision + recall)).toFixed(4))
      : null;

  return {
    truePositives,
    falsePositives,
    falseNegatives,
    precision,
    recall,
    f1
  };
}
