function normalizeWhitespace(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function verifySourceEvidence(questions, sections) {
  const sectionMap = new Map();
  for (const s of sections) {
    sectionMap.set(s.sectionId, normalizeWhitespace(s.text));
  }

  const errors = [];

  questions.forEach((q, idx) => {
    const qNum = idx + 1;
    if (!Array.isArray(q.sourceEvidence) || q.sourceEvidence.length === 0) {
      errors.push(`Question ${qNum}: Missing source evidence.`);
      return;
    }

    for (const ev of q.sourceEvidence) {
      const sectionText = sectionMap.get(ev.sectionId);
      if (!sectionText) {
        errors.push(`Question ${qNum}: Referenced sectionId "${ev.sectionId}" does not exist in source document.`);
        continue;
      }

      const normalizedQuote = normalizeWhitespace(ev.quote);
      if (normalizedQuote.length < 5) {
        errors.push(`Question ${qNum}: Source evidence quote is too short.`);
        continue;
      }

      if (!sectionText.includes(normalizedQuote)) {
        errors.push(`Question ${qNum}: Quoted excerpt "${ev.quote.slice(0, 60)}" was not found in ${ev.sectionId}.`);
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors
  };
}
