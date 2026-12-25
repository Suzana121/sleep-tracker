import { addMinutes } from './sleepMath';

// Bedtimes and alarms by how much sleep you want. Adults usually need 7 to 9 hours.
// Not built on "90-minute cycles": real cycles differ a lot between people and nights,
// so an alarm can't be timed to land between two of them.
export const FALL_ASLEEP = 15; // the time it takes to fall asleep, on average
const OPTIONS = [9 * 60, 8 * 60, 7 * 60];

// Your own goal is always in the list, the longest night first: a goal of 7:30 -> 9, 8, 7:30, 7
function options(goal, timeFor) {
  const lengths = [...new Set([...OPTIONS, goal])].sort((a, b) => b - a);
  return lengths.map((sleep) => ({
    sleep,
    isGoal: sleep === goal,
    minutes: timeFor(sleep + FALL_ASLEEP),
  }));
}

// When to get into bed to wake up at `wakeMin`: 07:00 -> 21:45, 22:45, 23:45
export function bedtimesFor(wakeMin, goal) {
  return options(goal, (total) => addMinutes(wakeMin, -total));
}

// When to set the alarm if you get into bed at `bedMin`
export function wakeTimesFor(bedMin, goal) {
  return options(goal, (total) => addMinutes(bedMin, total));
}
