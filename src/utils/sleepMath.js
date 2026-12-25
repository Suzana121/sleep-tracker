// כל השעות נשמרות כ"דקות מחצות": 23:00 = 1380, 07:00 = 420
export const DAY = 24 * 60;
// הצעד של כל שינוי שעה באפליקציה: גרירה בשעון וקוראי מסך
export const TIME_STEP = 5;
// The goal the ring fills toward and the planner marks: 8 hours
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

// כמה דקות היית במיטה, משעת השינה עד הקימה. השינה עצמה קצת קצרה יותר. עובד גם כשהלילה חוצה חצות: 23:00 -> 07:00 = 480
export function sleepDuration(bedMin, wakeMin) {
  return addMinutes(wakeMin, -bedMin);
}

// 440 -> "7:20"
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}
