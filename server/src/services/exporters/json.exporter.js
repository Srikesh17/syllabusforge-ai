export function exportAssessmentToJson(projectedAssessment) {
  const payload = {
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    ...projectedAssessment
  };
  return Buffer.from(JSON.stringify(payload, null, 2), 'utf8');
}
