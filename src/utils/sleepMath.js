// כל השעות נשמרות כ"דקות מחצות": 23:00 = 1380, 07:00 = 420
export const DAY = 24 * 60;
// הצעד של כל שינוי שעה באפליקציה: גרירה בשעון וקוראי מסך
export const TIME_STEP = 5;
// The sleep goal for one night: 8 hours
export const GOAL_MINUTES = 8 * 60;

// מוסיף או מוריד דקות, ותמיד נשאר בטווח של יממה אחת (0 עד 1439)
export function addMinutes(minutes, delta) {
  return (((minutes + delta) % DAY) + DAY) % DAY;
}

// 1380 -> "23:00"
export function formatTime(minutes) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

// כמה דקות ישנת. עובד גם כשהלילה חוצה חצות: 23:00 -> 07:00 = 480
export function sleepDuration(bedMin, wakeMin) {
  return addMinutes(wakeMin, -bedMin);
}

// 440 -> "7:20"
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}
// הערכה של שלבי השינה לפי האורך בלבד (אין חיישן): בערך 18% שינה עמוקה ו-22% REM,
// והשאר שינה קלה. מעוגל ל-5 דקות
const DEEP_SHARE = 0.18;
const REM_SHARE = 0.22;
export function sleepStages(minutes) {
  const round5 = (m) => Math.round(m / 5) * 5;
  const deep = round5(minutes * DEEP_SHARE);
  const rem = round5(minutes * REM_SHARE);
  return { deep, rem, light: Math.max(0, minutes - deep - rem) };
}
