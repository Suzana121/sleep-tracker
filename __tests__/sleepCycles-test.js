import { bedtimesFor, wakeTimesFor } from '../src/utils/sleepCycles';
import { formatTime } from '../src/utils/sleepMath';

const times = (list) => list.map((option) => formatTime(option.minutes));

test('bedtimes for waking up at 07:00, across midnight', () => {
  expect(times(bedtimesFor(7 * 60))).toEqual(['21:45', '23:15', '00:45']);
});

test('wake times for going to bed at 23:00, across midnight', () => {
  expect(times(wakeTimesFor(23 * 60))).toEqual(['08:15', '06:45', '05:15']);
});

test('only 7.5 hours or more is recommended', () => {
  expect(bedtimesFor(420).map((o) => [o.sleep, o.recommended])).toEqual([[540, true], [450, true], [360, false]]);
});

test('the two directions agree', () => {
  for (const option of bedtimesFor(6 * 60 + 30)) {
    const back = wakeTimesFor(option.minutes).find((o) => o.cycles === option.cycles);
    expect(back.minutes).toBe(6 * 60 + 30);
  }
});
