import { t } from '../i18n';
import { dayOfWeek, toDateString } from './dateMath';

// '2026-12-15' -> 'Tuesday, 15.12' / 'יום שלישי, 15.12'
export function formatNightDate(dateString) {
  const [, month, day] = dateString.split('-').map(Number);
  return t('nightDate', { day: t('days')[dayOfWeek(dateString)], date: `${day}.${month}` });
}

// התאריך של היום, לפי השעון של הטלפון: '2026-12-20'
// (לא toISOString: הוא מחזיר תאריך לפי UTC, ובלילה זה עלול להיות יום אחר)
export function todayString() {
  return toDateString(new Date());
}