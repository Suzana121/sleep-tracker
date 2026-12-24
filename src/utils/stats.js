import { addMinutes, DAY, sleepDuration } from './sleepMath';
import { addDays } from './dateMath';
import { typicalBedtime } from './reminder';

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

// "Usual" needs at least this many other nights, or it's just a comparison to one random night
export const MIN_USUAL_NIGHTS = 3;

// How far `minutes` is from `usual` on a 24-hour clock, across midnight too:
// 00:15 when it's usually 23:45 -> 30 (later), and the other way around -> -30 (earlier)
function clockDifference(minutes, usual) {
  return addMinutes(minutes - usual, DAY / 2) - DAY / 2;
}

// Everything the screen of one night shows, or null if that night isn't in the list
export function nightDetails(nights, id) {
  const index = nights.findIndex((n) => n.id === id);
  if (index === -1) return null;
  const night = nights[index];
  // The night before in the list, skipping an old copy of the same date
  const previous = nights.slice(index + 1).find((n) => n.date !== night.date) ?? null;
  const others = nights.filter((n) => n.date !== night.date);
  const minutes = nightDuration(night);

  let usual = null;
  if (others.length >= MIN_USUAL_NIGHTS) {
    const average = others.reduce((sum, n) => sum + nightDuration(n), 0) / others.length;
    usual = {
      minutesDiff: Math.round(minutes - average),
      bedDiff: clockDifference(night.bedMin, typicalBedtime(others)),
    };
  }
  return { night, minutes, changeMinutes: previous ? minutes - nightDuration(previous) : null, usual };
}
