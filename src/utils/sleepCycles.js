import { addMinutes } from './sleepMath';

// Sleep comes in cycles of about 90 minutes, and waking up between two cycles feels easier
// than in the middle of one. These are averages: real cycles differ between people and nights.
export const CYCLE = 90;
export const FALL_ASLEEP = 15; // the time it takes to fall asleep, on average
const OPTIONS = [6, 5, 4]; // 9, 7.5 and 6 hours, the longest night first
const ENOUGH_CYCLES = 5; // 7.5 hours or more is marked as recommended

function options(timeFor) {
  return OPTIONS.map((cycles) => ({
    cycles,
    sleep: cycles * CYCLE,
    recommended: cycles >= ENOUGH_CYCLES,
    minutes: timeFor(cycles * CYCLE + FALL_ASLEEP),
  }));
}

// When to get into bed to wake up at `wakeMin`: 07:00 -> 21:45, 23:15, 00:45
export function bedtimesFor(wakeMin) {
  return options((total) => addMinutes(wakeMin, -total));
}

// When to set the alarm if you get into bed at `bedMin`
export function wakeTimesFor(bedMin) {
  return options((total) => addMinutes(bedMin, total));
}
