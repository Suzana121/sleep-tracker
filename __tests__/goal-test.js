import { clampGoal, DEFAULT_GOAL, formatGoal, goalPercent, parseGoal } from '../src/utils/goal';

test('a saved goal is read back, and anything missing or broken is 8 hours', () => {
  expect(parseGoal('450')).toBe(450);
  expect(parseGoal(null)).toBe(DEFAULT_GOAL);
  expect(parseGoal('abc')).toBe(DEFAULT_GOAL);
});

test('the goal stays between 7 and 10 hours', () => {
  expect([clampGoal(405), clampGoal(450), clampGoal(615)]).toEqual([420, 450, 600]);
});

test('whole hours are written without minutes', () => {
  expect([formatGoal(480), formatGoal(450), formatGoal(600)]).toEqual(['8', '7:30', '10']);
});

test('the percent follows the goal and stops at 100', () => {
  expect([goalPercent(440, 480), goalPercent(450, 450), goalPercent(600, 480)]).toEqual([92, 100, 100]);
});
