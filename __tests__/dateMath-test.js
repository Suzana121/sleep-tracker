import { toDateString, addDays, dayOfWeek, monthGrid } from '../src/utils/dateMath';

describe('toDateString', () => {
  test('pads month and day', () => {
    expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('addDays', () => {
  test('goes back one day', () => {
    expect(addDays('2026-12-20', -1)).toBe('2026-12-19');
  });

  test('crosses into the next month and year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  test('handles a leap day', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
});

describe('dayOfWeek', () => {
  test('0 is Sunday, 6 is Saturday', () => {
    expect(dayOfWeek('2026-12-20')).toBe(0);
    expect(dayOfWeek('2026-12-26')).toBe(6);
  });
});

describe('monthGrid', () => {
  // December 2026 starts on a Tuesday and has 31 days
  const grid = monthGrid(2026, 11);

  test('has whole weeks', () => {
    expect(grid.length % 7).toBe(0);
  });

  test('starts with empty cells before the 1st', () => {
    expect(grid.slice(0, 3)).toEqual([null, null, '2026-12-01']);
  });

  test('contains every day of the month once', () => {
    const days = grid.filter(Boolean);
    expect(days).toHaveLength(31);
    expect(days[30]).toBe('2026-12-31');
  });
});
