import { SMALL_DIFFERENCE } from './insights';
import { averageMinutes, lastSevenDays, nightDuration } from './stats';

// Pure functions for the weekly average and ideal sleep cards on the Insights screen (regularity.js has the regularity one).
// Each one returns { ready: true, ... }, or { ready: false, need } = how many more nights it takes.

export const MIN_NIGHTS = 3; // fewer than this and one odd night decides everything
const GOOD_QUALITY = 4; // 'Rested' or 'Wide awake'

const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;

// Old nights can have more than one copy of a date. The first one counts, like in lastSevenDays()
function onePerDate(nights) {
  const seen = new Set();
  return nights.filter(({ date }) => !seen.has(date) && seen.add(date));
}

// The average night of the last 7 days next to the goal. diff < 0 = below it.
// Not a "sleep debt": how much sleep one person is missing can't be worked out from bedtimes.
// Days that weren't logged are left out: we don't know how long they were
export function weekVsGoal(nights, today, goal) {
  const week = lastSevenDays(nights, today);
  const minutes = averageMinutes(week);
  if (minutes === null) return { ready: false, need: 1 };
  const diff = minutes - goal;
  return {
    ready: true,
    minutes,
    diff,
    isClose: Math.abs(diff) < SMALL_DIFFERENCE,
    nights: week.filter((d) => d.night).length,
  };
}

// How long you sleep on the nights you wake up rested, next to all the other nights (null if there are too few)
export function idealSleep(nights) {
  const all = onePerDate(nights);
  const good = all.filter((n) => n.quality >= GOOD_QUALITY);
  const others = all.filter((n) => n.quality < GOOD_QUALITY);
  if (good.length < MIN_NIGHTS) return { ready: false, need: MIN_NIGHTS - good.length };
  const averageDuration = (list) => Math.round(average(list.map(nightDuration)));
  return {
    ready: true,
    minutes: averageDuration(good),
    nights: good.length,
    othersMinutes: others.length >= MIN_NIGHTS ? averageDuration(others) : null,
  };
}
