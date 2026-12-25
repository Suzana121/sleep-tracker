import { bedtimesFor, wakeTimesFor } from '../src/utils/bedtimePlan';
import { formatTime } from '../src/utils/sleepMath';

const times = (list) => list.map((option) => formatTime(option.minutes));

test('bedtimes for waking up at 07:00', () => {
  expect(times(bedtimesFor(7 * 60, 480))).toEqual(['21:45', '22:45', '23:45']);
});

test('wake times for going to bed at 23:00, across midnight', () => {
  expect(times(wakeTimesFor(23 * 60, 480))).toEqual(['08:15', '07:15', '06:15']);
});

test('the goal is marked, and not listed twice', () => {
  expect(bedtimesFor(420, 480).map((o) => [o.sleep, o.isGoal])).toEqual([[540, false], [480, true], [420, false]]);
});

test('the two directions agree', () => {
  for (const option of bedtimesFor(6 * 60 + 30, 450)) {
    const back = wakeTimesFor(option.minutes, 450).find((o) => o.sleep === option.sleep);
    expect(back.minutes).toBe(6 * 60 + 30);
  }
});

test('a goal that is not a whole hour gets its own place in the list', () => {
  const list = bedtimesFor(7 * 60, 450);
  expect(list.map((o) => [o.sleep, o.isGoal])).toEqual([[540, false], [480, false], [450, true], [420, false]]);
  expect(times(list)[2]).toBe('23:15');
});
