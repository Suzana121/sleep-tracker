import { GOAL_MINUTES } from './sleepMath';
import { lastSevenDays, nightDuration } from './stats';

// Pure functions for the sleep debt and ideal sleep cards on the Insights screen (regularity.js has the regularity one).
// Each one returns { ready: true, ... }, or { ready: false, need } = how many more nights it takes.

export const MIN_NIGHTS = 3; // fewer than this and one odd night decides everything
const GOOD_QUALITY = 4; // 'Rested' or 'Wide awake'

const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;

// Old nights can have more than one copy of a date. The first one counts, like in lastSevenDays()
function onePerDate(nights) {
  const seen = new Set();
  return nights.filter(({ date }) => !seen.has(date) && seen.add(date));
}

// How much sleep is missing in the last 7 days, against 8 hours a night. A long night pays back a short one.
// Days that weren't logged are left out: we don't know how long they were
export function sleepDebt(nights, today) {
  const logged = lastSevenDays(nights, today).filter((d) => d.night);
  if (logged.length === 0) return { ready: false, need: 1 };
  const missing = logged.reduce((sum, d) => sum + GOAL_MINUTES - d.minutes, 0);
  return { ready: true, debt: Math.max(0, missing), nights: logged.length };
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
