// Pure date helpers on 'YYYY-MM-DD' strings, with no React or translations,
// so they are easy to test. Dates are built from parts (not new Date('2026-12-15'),
// which is parsed as UTC and can land on the wrong day).

function parse(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Date -> '2026-12-20', using the phone's local time
export function toDateString(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

// ('2026-12-20', -1) -> '2026-12-19'
export function addDays(dateString, days) {
  const date = parse(dateString);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

// '2026-12-20' -> 0 (Sunday) ... 6 (Saturday)
export function dayOfWeek(dateString) {
  return parse(dateString).getDay();
}
