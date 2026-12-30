import { DAY, addMinutes } from './sleepMath';

// Pure helpers for the bedtime reminder. Times are minutes after midnight, like everywhere else.

// The reminder goes off this long before your usual bedtime
export const REMINDER_LEAD = 30;
// Like an alarm clock, a first notification says that the reminder is about to come
export const HEADS_UP = 5;
// When there are no nights yet: 22:30, half an hour before 23:00
export const DEFAULT_REMINDER = 22 * 60 + 30;
// The − and + buttons move the reminder by this much
export const REMINDER_STEP = 15;

const round5 = (minutes) => Math.round(minutes / 5) * 5;

// Your usual bedtime, as the average of all your bedtimes, rounded to 5 minutes. null if no nights.
// A plain average breaks across midnight: 23:30 and 00:30 would average to noon.
// So times before noon count as "late evening": 00:30 becomes 24:30, and the average is 24:00 = 00:00.
export function typicalBedtime(nights) {
  if (nights.length === 0) return null;
  const total = nights.reduce((sum, n) => sum + (n.bedMin < DAY / 2 ? n.bedMin + DAY : n.bedMin), 0);
  return addMinutes(round5(total / nights.length), 0);
}

// The time the reminder suggests: half an hour before your usual bedtime
export function suggestedReminder(nights) {
  const bedtime = typicalBedtime(nights);
  return bedtime === null ? DEFAULT_REMINDER : addMinutes(bedtime, -REMINDER_LEAD);
}

// Without exact alarms Android can deliver tonight's reminder late, and scheduling it again would move it to
// tomorrow. true from the heads-up until 3 hours after the reminder, when one may still be on its way
const LATE_WINDOW = 3 * 60;
export function mayStillArrive(now, minutes) {
  return addMinutes(now, HEADS_UP - minutes) <= HEADS_UP + LATE_WINDOW;
}

// 1350 -> { hour: 22, minute: 30 }, the shape a daily notification trigger needs
export function toHourMinute(minutes) {
  return { hour: Math.floor(minutes / 60), minute: minutes % 60 };
}
