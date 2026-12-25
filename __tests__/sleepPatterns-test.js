import { idealSleep, weekVsGoal } from '../src/utils/sleepPatterns';
import { addDays } from '../src/utils/dateMath';

const TODAY = '2026-12-24';
// The night `daysAgo` days before today
const night = (daysAgo, bedMin, hours, quality = 3) => {
  const date = addDays(TODAY, -daysAgo);
  return { id: date, date, bedMin, wakeMin: (bedMin + hours * 60) % 1440, quality };
};

describe('weekVsGoal', () => {
  test('averages the week, days not logged are left out', () => {
    const nights = [night(0, 1380, 6), night(1, 1380, 9), night(6, 1380, 6), night(7, 1380, 3)];
    expect(weekVsGoal(nights, TODAY, 480)).toEqual({ ready: true, minutes: 420, diff: -60, isClose: false, nights: 3 });
  });

  test('follows the goal', () => {
    const nights = [night(0, 1380, 7.5)];
    expect(weekVsGoal(nights, TODAY, 450)).toMatchObject({ diff: 0, isClose: true });
    expect(weekVsGoal(nights, TODAY, 420)).toMatchObject({ diff: 30, isClose: false });
  });

  test('needs a night this week', () => {
    expect(weekVsGoal([night(7, 1380, 8)], TODAY, 480)).toEqual({ ready: false, need: 1 });
  });
});

describe('idealSleep', () => {
  const good = [night(0, 1380, 8, 4), night(1, 1380, 8, 5), night(2, 1380, 7, 4)];

  test('averages the nights you woke up rested', () => {
    expect(idealSleep(good)).toEqual({ ready: true, minutes: 460, nights: 3, othersMinutes: null });
  });

  test('compares them to the other nights when there are enough', () => {
    const others = [3, 4, 5].map((d) => night(d, 1380, 6, 2));
    expect(idealSleep([...good, ...others]).othersMinutes).toBe(360);
  });

  test('says how many more good nights it needs', () => {
    expect(idealSleep([night(0, 1380, 8, 4), night(1, 1380, 8, 3)])).toEqual({ ready: false, need: 2 });
  });
});
