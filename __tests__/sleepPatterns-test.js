import { bedtimeRegularity, idealSleep, sleepDebt } from '../src/utils/sleepPatterns';
import { addDays } from '../src/utils/dateMath';

const TODAY = '2026-12-24';
// The night `daysAgo` days before today
const night = (daysAgo, bedMin, hours, quality = 3) => {
  const date = addDays(TODAY, -daysAgo);
  return { id: date, date, bedMin, wakeMin: (bedMin + hours * 60) % 1440, quality };
};

describe('bedtimeRegularity', () => {
  test('works across midnight', () => {
    const result = bedtimeRegularity([night(0, 23 * 60 + 30, 8), night(1, 30, 8), night(2, 0, 8)], TODAY);
    expect(result).toEqual({ ready: true, spread: 20, level: 'regular', bedtime: 0, nights: 3 });
  });

  test('bedtimes hours apart are irregular', () => {
    const result = bedtimeRegularity([night(0, 21 * 60, 8), night(1, 23 * 60, 8), night(2, 60, 8)], TODAY);
    expect([result.spread, result.level]).toEqual([80, 'irregular']);
  });

  test('uses only the last 14 days', () => {
    const nights = [night(0, 1380, 8), night(13, 1380, 8), night(14, 1380, 8)];
    expect(bedtimeRegularity(nights, TODAY)).toEqual({ ready: false, need: 1 });
  });

  test('counts a date with two copies once', () => {
    const nights = [night(0, 1380, 8), { ...night(0, 1200, 8), id: 'old' }, night(1, 1380, 8)];
    expect(bedtimeRegularity(nights, TODAY)).toEqual({ ready: false, need: 1 });
  });
});

describe('sleepDebt', () => {
  test('adds up the week, a long night pays back, days not logged are left out', () => {
    const nights = [night(0, 1380, 6), night(1, 1380, 9), night(6, 1380, 7), night(7, 1380, 3)];
    expect(sleepDebt(nights, TODAY)).toEqual({ ready: true, debt: 120, nights: 3 });
  });

  test('is never negative', () => {
    expect(sleepDebt([night(0, 1380, 10)], TODAY).debt).toBe(0);
  });

  test('needs a night this week', () => {
    expect(sleepDebt([night(7, 1380, 8)], TODAY)).toEqual({ ready: false, need: 1 });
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
