const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  const safe = FORMULA_PREFIX_REGEX.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function serializeCsvRow(cells) {
  return cells.map((cell) => sanitizeCsvCell(cell)).join(',');
}

export function serializeCsvTable(headers, rows) {
  const lines = [serializeCsvRow(headers), ...rows.map((row) => serializeCsvRow(row))];
  return `\uFEFF${lines.join('\r\n')}`;
}
