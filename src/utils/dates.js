import { t } from '../i18n';

// '2026-12-15' -> 'Tuesday, 15.12' / 'יום שלישי, 15.12'
export function formatNightDate(dateString) {
  // מפרקים ידנית: new Date('2026-12-15') מתפרש כ-UTC ועלול לתת יום לא נכון
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return t('nightDate', { day: t('days')[date.getDay()], date: `${day}.${month}` });
}

// התאריך של היום, לפי השעון של הטלפון: '2026-12-20'
// (לא toISOString: הוא מחזיר תאריך לפי UTC, ובלילה זה עלול להיות יום אחר)
export function todayString() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}