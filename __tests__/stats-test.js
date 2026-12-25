import { lastSevenDays, averageMinutes, dashboardStats, nightDetails } from '../src/utils/stats';

// A night from bedtime to wake time, written like the app stores it
const night = (date, bedMin, wakeMin) => ({ id: date, date, bedMin, wakeMin });

const TODAY = '2026-12-20';

// Newest first, like getNights() returns them
const nights = [
  night('2026-12-20', 1380, 420), // 8:00
  night('2026-12-19', 0, 330), // 5:30
  night('2026-12-17', 1410, 420), // 7:30
  night('2026-12-10', 1380, 360), // 7:00, older than the week
];

describe('lastSevenDays', () => {
  const week = lastSevenDays(nights, TODAY);

  test('returns 7 days ending today, oldest first', () => {
    expect(week).toHaveLength(7);
    expect(week[0].date).toBe('2026-12-14');
    expect(week[6].date).toBe(TODAY);
  });

  test('fills in minutes for logged days and null for empty ones', () => {
    expect(week.map((d) => d.minutes)).toEqual([null, null, null, 450, null, 330, 480]);
  });

  test('when a date has two nights, the newest one counts', () => {
    const twice = [night(TODAY, 1380, 420), night(TODAY, 1320, 300)];
    expect(lastSevenDays(twice, TODAY)[6].minutes).toBe(480);
  });
});

describe('averageMinutes', () => {
  test('averages only the days that have a night', () => {
    const week = lastSevenDays(nights, TODAY);
    expect(averageMinutes(week)).toBe(420); // (450 + 330 + 480) / 3
  });

  test('is null when nothing is logged', () => {
    expect(averageMinutes(lastSevenDays([], TODAY))).toBeNull();
  });

  test('rounds to whole minutes', () => {
    expect(averageMinutes([{ minutes: 400 }, { minutes: 401 }])).toBe(401);
  });
});

describe('dashboardStats', () => {
  test('shows the latest night and the change from the night before', () => {
    const stats = dashboardStats(nights, TODAY);
    expect(stats.night.date).toBe(TODAY);
    expect(stats.isLatest).toBe(true);
    expect(stats.minutes).toBe(480);
    expect(stats.changeMinutes).toBe(150); // 8:00 vs 5:30
    expect(stats.weekAverage).toBe(420);
    expect(stats.weekNights).toBe(3);
  });

  test('shows the day picked in the week chart', () => {
    const stats = dashboardStats(nights, TODAY, '2026-12-19');
    expect(stats.night.date).toBe('2026-12-19');
    expect(stats.isLatest).toBe(false);
    expect(stats.changeMinutes).toBe(-120); // 5:30 vs 7:30
  });

  test('falls back to the latest night when the picked day is empty', () => {
    const stats = dashboardStats(nights, TODAY, '2026-12-18');
    expect(stats.night.date).toBe(TODAY);
  });

  test('has no change for the oldest night', () => {
    const stats = dashboardStats(nights, TODAY, '2026-12-10');
    expect(stats.changeMinutes).toBeNull();
  });

  test('works for a new user with no nights', () => {
    const stats = dashboardStats([], TODAY);
    expect(stats.night).toBeNull();
    expect(stats.minutes).toBeNull();
    expect(stats.changeMinutes).toBeNull();
    expect(stats.weekAverage).toBeNull();
    expect(stats.weekNights).toBe(0);
  });
});

describe('nightDetails', () => {
  const entry = (date, bedMin, wakeMin) => ({ id: date, date, bedMin, wakeMin });
  const nights = [
    entry('2026-12-20', 15, 6 * 60 + 15), // 00:15 -> 06:15, 6 hours
    entry('2026-12-19', 23 * 60 + 45, 7 * 60 + 45), // 8 hours
    entry('2026-12-18', 23 * 60 + 45, 7 * 60 + 45),
    entry('2026-12-17', 23 * 60 + 45, 7 * 60 + 45),
  ];

  test('compares a night to the one before and to the usual, across midnight', () => {
    expect(nightDetails(nights, '2026-12-20')).toEqual({
      night: nights[0],
      minutes: 360,
      changeMinutes: -120,
      usual: { minutesDiff: -120, bedDiff: 30 },
    });
  });

  test('going to bed before midnight is earlier than a usual bedtime after it', () => {
    const late = [entry('2026-12-20', 23 * 60 + 45, 420), ...nights.slice(1).map((n) => ({ ...n, bedMin: 15 }))];
    expect(nightDetails(late, '2026-12-20').usual.bedDiff).toBe(-30);
  });

  test('the oldest night has no night before it', () => {
    expect(nightDetails(nights, '2026-12-17').changeMinutes).toBeNull();
  });

  test('has no "usual" with too few other nights', () => {
    expect(nightDetails(nights.slice(0, 3), '2026-12-20').usual).toBeNull();
  });

  test('is null for a night that is not in the list', () => {
    expect(nightDetails(nights, '2026-01-01')).toBeNull();
  });
});
