export function sanitizeFilenameSegment(value, fallback = 'assessment') {
  const raw = String(value || '').trim().toLowerCase();
  const cleaned = raw
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
}

export function buildExportFilename({ title, versionNumber, variant, format }) {
  const slug = sanitizeFilenameSegment(title, 'assessment');
  const ver = `v${Number(versionNumber) || 1}`;
  const varLabel = variant === 'educator' ? 'educator-key' : 'student';
  return `${slug}-${ver}-${varLabel}.${format}`;
}
