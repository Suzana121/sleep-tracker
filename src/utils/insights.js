import { TAGS } from '../data/tags';
import { averageTime, round5 } from './regularity';
import { nightDuration } from './stats';

// Pure functions for the Insights screen: how you wake up after nights with each tag,
// and what your good nights have in common. No React and no translations, so it's easy to test.

// A comparison needs at least this many nights on each side, or one odd night decides everything
export const MIN_NIGHTS = 3;
const GOOD_QUALITY = 4; // a battery of 80% or more
// Quality goes up to 5. A difference smaller than half a point (10%) is shown as "about the same"
const SMALL_DIFFERENCE = 0.5;

const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;

// Old nights can have more than one copy of a date. The first one counts, like in lastSevenDays()
function onePerDate(nights) {
  const seen = new Set();
  return nights.filter(({ date }) => !seen.has(date) && seen.add(date));
}

// One tag: the quality of nights with it next to nights without it, or null if there are too few.
// result: 'better' = you woke up more rested on nights with the tag
function compareTag(nights, tag) {
  const withTag = nights.filter((n) => n.tags?.includes(tag));
  const withoutTag = nights.filter((n) => !n.tags?.includes(tag));
  if (withTag.length < MIN_NIGHTS || withoutTag.length < MIN_NIGHTS) return null;

  const qualityWith = average(withTag.map((n) => n.quality));
  const qualityWithout = average(withoutTag.map((n) => n.quality));
  const diff = qualityWith - qualityWithout;
  let result = 'same';
  if (Math.abs(diff) >= SMALL_DIFFERENCE) result = diff > 0 ? 'better' : 'worse';
  return { tag, qualityWith, qualityWithout, diff, result };
}

// Every tag with enough nights, the biggest difference first
export function tagInsights(nights) {
  const all = onePerDate(nights);
  return TAGS.map(({ id }) => compareTag(all, id))
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

const usualNight = (nights) => ({
  bed: averageTime(nights.map((n) => n.bedMin)),
  wake: averageTime(nights.map((n) => n.wakeMin)),
  minutes: round5(average(nights.map(nightDuration))), // to 5 minutes, like the times next to it
});

// The average night you woke up rested from, next to the average of the others (null if there are too few).
// -> { ready: false, count, total, need }, or { ready: true, count, total, good, others } with { bed, wake, minutes } in each
export function goodNights(nights) {
  const all = onePerDate(nights);
  const good = all.filter((n) => n.quality >= GOOD_QUALITY);
  const others = all.filter((n) => n.quality < GOOD_QUALITY);
  if (good.length < MIN_NIGHTS) {
    return { ready: false, count: good.length, total: all.length, need: MIN_NIGHTS - good.length };
  }
  return {
    ready: true,
    count: good.length,
    total: all.length,
    good: usualNight(good),
    others: others.length >= MIN_NIGHTS ? usualNight(others) : null,
  };
}
