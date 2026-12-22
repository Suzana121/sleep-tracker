import { TAGS } from '../data/tags';
import { nightDuration } from './stats';

// Pure functions for the Insights screen: for each tag, compare the nights
// with it to the nights without it. No React and no translations, so it's easy to test.

// A comparison needs at least this many nights on each side, or one odd night decides everything
export const MIN_NIGHTS = 3;
// A difference smaller than this (in minutes) is shown as "about the same"
export const SMALL_DIFFERENCE = 10;

function average(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// One tag: nights with it vs. nights without it.
// minutesDiff > 0 = you slept longer on nights with the tag
function compareTag(nights, tag) {
  const withTag = nights.filter((n) => n.tags?.includes(tag));
  const withoutTag = nights.filter((n) => !n.tags?.includes(tag));
  const result = { tag, nightsWith: withTag.length, nightsWithout: withoutTag.length };

  if (withTag.length < MIN_NIGHTS || withoutTag.length < MIN_NIGHTS) {
    return {
      ...result,
      ready: false,
      // how many more nights to log before this tag gets an insight
      needWith: Math.max(0, MIN_NIGHTS - withTag.length),
      needWithout: Math.max(0, MIN_NIGHTS - withoutTag.length),
    };
  }

  const minutesDiff = Math.round(average(withTag.map(nightDuration)) - average(withoutTag.map(nightDuration)));
  const qualityWith = average(withTag.map((n) => n.quality));
  const qualityWithout = average(withoutTag.map((n) => n.quality));
  return {
    ...result,
    ready: true,
    minutesDiff,
    isSmall: Math.abs(minutesDiff) < SMALL_DIFFERENCE,
    qualityWith,
    qualityWithout,
  };
}

// Everything the Insights screen shows.
// ready: tags with enough nights, the biggest difference first.
// waiting: tags that need more nights, the closest to ready first.
export function tagInsights(nights) {
  const all = TAGS.map(({ id }) => compareTag(nights, id));
  const ready = all
    .filter((i) => i.ready)
    .sort((a, b) => Math.abs(b.minutesDiff) - Math.abs(a.minutesDiff));
  const waiting = all
    .filter((i) => !i.ready)
    .sort((a, b) => a.needWith + a.needWithout - (b.needWith + b.needWithout));
  return { ready, waiting };
}
