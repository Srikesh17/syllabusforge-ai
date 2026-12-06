import crypto from 'node:crypto';

export function normalizeSnapshotForHash(snapshot) {
  const questionType = snapshot.questionType || snapshot.type || 'mcq';
  const normalized = {
    questionType,
    questionText: String(snapshot.questionText ?? snapshot.question ?? '').trim(),
    difficulty: String(snapshot.difficulty || 'medium').trim(),
    bloomLevel: String(snapshot.bloomLevel || 'understand').trim(),
    topic: String(snapshot.topic || '').trim(),
    tags: Array.isArray(snapshot.tags) ? snapshot.tags.map((t) => String(t).trim()) : [],
    questionData: snapshot.questionData || {},
    explanation: String(snapshot.explanation || '').trim(),
    sourceEvidence: Array.isArray(snapshot.sourceEvidence) ? snapshot.sourceEvidence : []
  };
  return normalized;
}

export function computeSnapshotHash(snapshot) {
  const normalized = normalizeSnapshotForHash(snapshot);
  return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

export function isMaterialContentChange(prevSnapshot, nextSnapshot) {
  if (!prevSnapshot) {
    return true;
  }
  const prevNorm = normalizeSnapshotForHash(prevSnapshot);
  const nextNorm = normalizeSnapshotForHash(nextSnapshot);
  const materialKeys = ['questionType', 'questionText', 'difficulty', 'bloomLevel', 'questionData', 'explanation', 'sourceEvidence'];
  for (const key of materialKeys) {
    if (JSON.stringify(prevNorm[key]) !== JSON.stringify(nextNorm[key])) {
      return true;
    }
  }
  return false;
}

export function computeChangedFields(prevSnapshot, nextSnapshot) {
  if (!prevSnapshot) {
    return ['initial'];
  }
  const prevNorm = normalizeSnapshotForHash(prevSnapshot);
  const nextNorm = normalizeSnapshotForHash(nextSnapshot);
  const changed = [];
  for (const key of Object.keys(nextNorm)) {
    if (JSON.stringify(prevNorm[key]) !== JSON.stringify(nextNorm[key])) {
      changed.push(key);
    }
  }
  return changed;
}
