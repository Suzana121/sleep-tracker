import { addDays, toDateString } from './dateMath';
import { DAY, TIME_STEP } from './sleepMath';

// Turns raw sleep samples from the phone's health app into one night.
// Plain functions, the same for iPhone and Android, so they are easy to test.
//
// A sample is { start, end, stage, source }: start and end in milliseconds, source = who recorded it
// (a watch, the phone, another app), and stage is one of
// 'deep' | 'rem' | 'light' | 'asleep' (stage unknown) | 'awake' | 'inBed'

const MINUTE = 60 * 1000;
const MAX_GAP = 60 * MINUTE; // up to an hour awake is still the same night
const isAsleep = (sample) => ['deep', 'rem', 'light', 'asleep'].includes(sample.stage);
const hasStages = (samples) => samples.some((s) => s.stage === 'deep' || s.stage === 'rem');

// The time to search for the night that ends on `date`: from noon the day before to the end of the day
export function searchRange(date) {
  const at = (dateString, hour) => {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day, hour);
  };
  return { from: at(addDays(date, -1), 12), to: at(addDays(date, 1), 0) };
}

// Splits the samples into sleeps: a new one starts after a long gap
function splitSleeps(samples) {
  const sleeps = [];
  for (const sample of [...samples].sort((a, b) => a.start - b.start)) {
    const last = sleeps[sleeps.length - 1];
    if (last && sample.start - last.end <= MAX_GAP) {
      last.samples.push(sample);
      last.end = Math.max(last.end, sample.end);
    } else {
      sleeps.push({ start: sample.start, end: sample.end, samples: [sample] });
    }
  }
  return sleeps;
}

// 23:42 -> 1420 (23:40). The sleep clock moves in 5-minute steps too
function toMinutes(time) {
  const date = new Date(time);
  const minutes = date.getHours() * 60 + date.getMinutes();
  return (Math.round(minutes / TIME_STEP) * TIME_STEP) % DAY;
}

function stageMinutes(samples) {
  const total = { deep: 0, rem: 0, light: 0, awake: 0 };
  for (const { stage, start, end } of samples) {
    const key = stage === 'asleep' ? 'light' : stage;
    if (key in total) total[key] += end - start;
  }
  return Object.fromEntries(Object.entries(total).map(([key, time]) => [key, Math.round(time / MINUTE)]));
}

// The main sleep one source recorded that ended on `date`, or null
function nightFromSource(samples, date) {
  const asleep = samples.filter(isAsleep);
  // An iPhone without a watch may only know when you were in bed
  const sleeps = splitSleeps(asleep.length > 0 ? asleep : samples.filter((s) => s.stage === 'inBed'));
  const thatDay = sleeps.filter((sleep) => toDateString(new Date(sleep.end)) === date);
  if (thatDay.length === 0) return null;
  // The longest one: the others are naps
  const main = thatDay.reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));
  const inside = samples.filter((s) => s.start >= main.start && s.end <= main.end);
  return {
    length: main.end - main.start,
    bedMin: toMinutes(main.start),
    wakeMin: toMinutes(main.end),
    stages: hasStages(inside) ? stageMinutes(inside) : null,
  };
}

// -> { bedMin, wakeMin, stages }, or null if there is no sleep for that date.
// A watch and a phone can both record the same night, so the samples are never mixed:
// one source is used, preferring one that measured stages and then the longest
export function healthNight(samples, date) {
  const bySource = {};
  for (const sample of samples) (bySource[sample.source] ??= []).push(sample);
  const nights = Object.values(bySource)
    .map((list) => nightFromSource(list, date))
    .filter(Boolean)
    .sort((a, b) => Boolean(b.stages) - Boolean(a.stages) || b.length - a.length);
  if (nights.length === 0) return null;
  const { bedMin, wakeMin, stages } = nights[0];
  return { bedMin, wakeMin, stages };
}
