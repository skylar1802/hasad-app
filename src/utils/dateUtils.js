// Local-calendar date keys (YYYY-MM-DD). Unlike toISOString(), these flip at
// the user's local midnight, not UTC midnight.
export function getLocalDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateKey, days) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return getLocalDateKey(date);
}

export function getYesterdayKey(d = new Date()) {
  return addDays(getLocalDateKey(d), -1);
}

export function dateFromKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function eachDayOfRange(startKey, endKey) {
  const days = [];
  let cur = startKey;
  while (cur <= endKey) {
    days.push(cur);
    cur = addDays(cur, 1);
  }
  return days;
}
