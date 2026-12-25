import { bedtimesFor, wakeTimesFor } from '../src/utils/bedtimePlan';
import { formatTime } from '../src/utils/sleepMath';

const times = (list) => list.map((option) => formatTime(option.minutes));

test('bedtimes for waking up at 07:00', () => {
  expect(times(bedtimesFor(7 * 60))).toEqual(['21:45', '22:45', '23:45']);
});

test('wake times for going to bed at 23:00, across midnight', () => {
  expect(times(wakeTimesFor(23 * 60))).toEqual(['08:15', '07:15', '06:15']);
});

test('only the 8-hour option is marked as the goal', () => {
  expect(bedtimesFor(420).map((o) => [o.sleep, o.isGoal])).toEqual([[540, false], [480, true], [420, false]]);
});

test('the two directions agree', () => {
  for (const option of bedtimesFor(6 * 60 + 30)) {
    const back = wakeTimesFor(option.minutes).find((o) => o.sleep === option.sleep);
    expect(back.minutes).toBe(6 * 60 + 30);
  }
});
