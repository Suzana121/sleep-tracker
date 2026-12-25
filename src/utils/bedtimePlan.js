import { addMinutes, GOAL_MINUTES } from './sleepMath';

// Bedtimes and alarms by how much sleep you want. Adults usually need 7 to 9 hours.
// Not built on "90-minute cycles": real cycles differ a lot between people and nights,
// so an alarm can't be timed to land between two of them.
export const FALL_ASLEEP = 15; // the time it takes to fall asleep, on average
const OPTIONS = [9 * 60, 8 * 60, 7 * 60]; // the longest night first

function options(timeFor) {
  return OPTIONS.map((sleep) => ({
    sleep,
    isGoal: sleep === GOAL_MINUTES,
    minutes: timeFor(sleep + FALL_ASLEEP),
  }));
}

// When to get into bed to wake up at `wakeMin`: 07:00 -> 21:45, 22:45, 23:45
export function bedtimesFor(wakeMin) {
  return options((total) => addMinutes(wakeMin, -total));
}

// When to set the alarm if you get into bed at `bedMin`
export function wakeTimesFor(bedMin) {
  return options((total) => addMinutes(bedMin, total));
}
