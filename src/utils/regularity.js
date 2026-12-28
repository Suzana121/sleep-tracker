import { addDays } from './dateMath';
import { addMinutes, DAY } from './sleepMath';

// How steady your sleep times are: how far bedtime and wake time usually land from your average.
// Pure functions, no React and no translations, so it's easy to test.

export const REGULARITY_DAYS = 14; // only the last two weeks count
export const REGULARITY_MIN_NIGHTS = 7; // fewer nights than this say too little
// Descriptions, not health limits: research has no agreed number for "regular enough"
const STEADY = 30;
const FAIRLY_STEADY = 60;

export const round5 = (minutes) => Math.round(minutes / 5) * 5;
const angle = (minutes) => (minutes / DAY) * 2 * Math.PI;

// The times sit on a circle, like on a clock, so 23:30 and 00:30 average to 00:00 and not to noon,
// and it works for someone who sleeps during the day too
function circleAverage(times) {
  const sin = times.reduce((sum, m) => sum + Math.sin(angle(m)), 0);
  const cos = times.reduce((sum, m) => sum + Math.cos(angle(m)), 0);
  return (Math.atan2(sin, cos) / (2 * Math.PI)) * DAY;
}

// The average time of day, rounded to 5 minutes: [1410, 30] -> 0
export const averageTime = (times) => addMinutes(round5(circleAverage(times)), 0);

// The average time and the standard deviation around it, in minutes
function spread(times) {
  const average = circleAverage(times);
  // the short way around the clock from the average: between -12 and +12 hours
  const distances = times.map((m) => addMinutes(m - average, DAY / 2) - DAY / 2);
  const variance = distances.reduce((sum, d) => sum + d * d, 0) / (times.length - 1);
  return { average: averageTime(times), deviation: Math.sqrt(variance) };
}

function levelFor(deviation) {
  if (deviation <= STEADY) return 'steady';
  if (deviation <= FAIRLY_STEADY) return 'fairly';
  return 'varied';
}

// `nights` is sorted newest first. -> { ready: false, need }, or
// { ready: true, count, level, bed: { average, deviation }, wake: { average, deviation } }
// The level follows the time that moves more. Deviations are rounded to 5 minutes, for display
export function sleepRegularity(nights, today) {
  const from = addDays(today, 1 - REGULARITY_DAYS);
  const byDate = {};
  for (const night of nights) {
    if (night.date >= from && night.date <= today) byDate[night.date] ??= night;
  }
  const recent = Object.values(byDate);
  if (recent.length < REGULARITY_MIN_NIGHTS) {
    return { ready: false, need: REGULARITY_MIN_NIGHTS - recent.length };
  }

  const bed = spread(recent.map((n) => n.bedMin));
  const wake = spread(recent.map((n) => n.wakeMin));
  const rounded = ({ average, deviation }) => ({ average, deviation: round5(deviation) });
  return {
    ready: true,
    count: recent.length,
    level: levelFor(Math.max(bed.deviation, wake.deviation)),
    bed: rounded(bed),
    wake: rounded(wake),
  };
}
