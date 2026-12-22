import { sleepDuration } from './sleepMath';
import { addDays } from './dateMath';

// Pure functions that turn the list of nights into dashboard numbers.
// `nights` is sorted newest first, like getNights() returns it.

export const SHORT_NIGHT_MIN = 6 * 60;

export function nightDuration(night) {
  return sleepDuration(night.bedMin, night.wakeMin);
}

// The 7 days ending today, oldest first, each with its night (or null).
// If a day has more than one night, the newest one counts.
export function lastSevenDays(nights, today) {
  const byDate = {};
  for (const night of nights) {
    if (!byDate[night.date]) byDate[night.date] = night;
  }
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const night = byDate[date] ?? null;
    return { date, night, minutes: night ? nightDuration(night) : null };
  });
}

// Average minutes of sleep over the days that have a night. null if none
export function averageMinutes(days) {
  const logged = days.filter((d) => d.minutes !== null);
  if (logged.length === 0) return null;
  const total = logged.reduce((sum, d) => sum + d.minutes, 0);
  return Math.round(total / logged.length);
}

// Everything the dashboard shows, computed in one place.
// `selectedDate` is the day picked in the week chart; null (or a day with no night) = the latest night
export function dashboardStats(nights, today, selectedDate = null) {
  const week = lastSevenDays(nights, today);
  const index = Math.max(0, nights.findIndex((n) => n.date === selectedDate));
  const night = nights[index] ?? null;
  const previous = nights[index + 1] ?? null;
  return {
    night,
    isLatest: index === 0,
    minutes: night ? nightDuration(night) : null,
    // difference from the night before, in minutes (null if there is no night before)
    changeMinutes: night && previous ? nightDuration(night) - nightDuration(previous) : null,
    week,
    weekAverage: averageMinutes(week),
    weekNights: week.filter((d) => d.night).length,
  };
}
