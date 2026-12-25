import { formatDuration } from './sleepMath';

// The sleep goal picked in Settings, in minutes. Pure functions, so they're easy to test.

export const DEFAULT_GOAL = 8 * 60;
export const GOAL_STEP = 15;
// The recommended range over all ages from 14 up. A shorter goal isn't offered:
// sleeping less on purpose is a treatment that needs guidance
export const MIN_GOAL = 7 * 60;
export const MAX_GOAL = 10 * 60;

export function clampGoal(minutes) {
  return Math.min(MAX_GOAL, Math.max(MIN_GOAL, minutes));
}

// What was saved on the phone ('450' or null) -> a goal the app can use
export function parseGoal(saved) {
  const minutes = Number.parseInt(saved, 10);
  return Number.isNaN(minutes) ? DEFAULT_GOAL : clampGoal(minutes);
}

// For a sentence: 480 -> '8', 450 -> '7:30'
export function formatGoal(minutes) {
  return minutes % 60 === 0 ? String(minutes / 60) : formatDuration(minutes);
}

// How full the ring is: 7:20 of 8 hours -> 92. Never more than 100
export function goalPercent(minutes, goal) {
  return Math.min(100, Math.round((minutes / goal) * 100));
}
