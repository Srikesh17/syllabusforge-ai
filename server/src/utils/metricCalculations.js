export function safeRate(numerator, denominator, precision = 2) {
  if (denominator === null || denominator === undefined || Number(denominator) <= 0) {
    return null;
  }
  const num = Number(numerator || 0);
  const den = Number(denominator);
  return Number(((num / den) * 100).toFixed(precision));
}

export function safeRatio(numerator, denominator, precision = 2) {
  if (denominator === null || denominator === undefined || Number(denominator) <= 0) {
    return null;
  }
  return Number((Number(numerator || 0) / Number(denominator)).toFixed(precision));
}

export function computeMedian(values) {
  const valid = values
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v))
    .sort((a, b) => a - b);
  if (valid.length === 0) return null;
  const mid = Math.floor(valid.length / 2);
  if (valid.length % 2 === 1) return valid[mid];
  return Number(((valid[mid - 1] + valid[mid]) / 2).toFixed(2));
}

export function computeMean(values) {
  const valid = values.map((v) => Number(v)).filter((v) => Number.isFinite(v));
  if (valid.length === 0) return null;
  const sum = valid.reduce((acc, v) => acc + v, 0);
  return Number((sum / valid.length).toFixed(2));
}
