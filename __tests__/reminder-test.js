import { mayStillArrive, typicalBedtime, suggestedReminder, toHourMinute, DEFAULT_REMINDER } from '../src/utils/reminder';

const bed = (bedMin) => ({ bedMin, wakeMin: 420 });

describe('typicalBedtime', () => {
  test('averages bedtimes on the same side of midnight', () => {
    expect(typicalBedtime([bed(1380), bed(1410)])).toBe(1395); // 23:00 and 23:30 -> 23:15
  });

  test('averages across midnight instead of landing at noon', () => {
    expect(typicalBedtime([bed(1410), bed(30)])).toBe(0); // 23:30 and 00:30 -> 00:00
    expect(typicalBedtime([bed(1380), bed(60), bed(30)])).toBe(10); // 23:00, 01:00, 00:30 -> 00:10
  });

  test('rounds to 5 minutes', () => {
    expect(typicalBedtime([bed(1380), bed(1387)])).toBe(1385); // 23:03.5 -> 23:05
  });

  test('is null with no nights', () => {
    expect(typicalBedtime([])).toBeNull();
  });
});

describe('suggestedReminder', () => {
  test('is half an hour before your usual bedtime', () => {
    expect(suggestedReminder([bed(1380), bed(1380)])).toBe(1350); // 23:00 -> 22:30
  });

  test('wraps back past midnight', () => {
    expect(suggestedReminder([bed(15)])).toBe(1425); // 00:15 -> 23:45
  });

  test('uses 22:30 when there are no nights yet', () => {
    expect(suggestedReminder([])).toBe(DEFAULT_REMINDER);
  });
});

describe('toHourMinute', () => {
  test('splits minutes after midnight into hour and minute', () => {
    expect(toHourMinute(1350)).toEqual({ hour: 22, minute: 30 });
    expect(toHourMinute(0)).toEqual({ hour: 0, minute: 0 });
    expect(toHourMinute(425)).toEqual({ hour: 7, minute: 5 });
  });
});

test('tonight\'s reminder may still arrive from the heads-up until 3 hours after it, across midnight too', () => {
  expect([1344, 1345, 1350, 1355, 90, 91, 720].map((now) => mayStillArrive(now, 1350))).toEqual(
    [false, true, true, true, true, false, false] // 22:24, 22:25, 22:30, 22:35, 01:30, 01:31, 12:00
  );
});
