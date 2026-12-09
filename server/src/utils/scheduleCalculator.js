export function computeNextRunAt({ frequency = 'daily', hour = 9, minute = 0, weekdays = [] }, fromDate = new Date()) {
  const base = new Date(fromDate.getTime());
  const next = new Date(base.getTime());
  next.setUTCSeconds(0, 0);
  next.setUTCHours(Number(hour) || 9, Number(minute) || 0, 0, 0);

  if (next <= base) {
    next.setUTCDate(next.getUTCDate() + 1);
  }

  if (frequency === 'weekly') {
    const targetDay = Array.isArray(weekdays) && weekdays.length > 0 ? Number(weekdays[0]) : 1;
    while (next.getUTCDay() !== targetDay) {
      next.setUTCDate(next.getUTCDate() + 1);
    }
  } else if (frequency === 'weekdays' && Array.isArray(weekdays) && weekdays.length > 0) {
    const allowed = new Set(weekdays.map(Number));
    let guard = 0;
    while (!allowed.has(next.getUTCDay()) && guard < 8) {
      next.setUTCDate(next.getUTCDate() + 1);
      guard++;
    }
  }

  return next.toISOString();
}
