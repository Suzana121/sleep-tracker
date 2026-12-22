import {
  addMinutes,
  formatTime,
  sleepDuration,
  formatDuration,
  sleepStages,
} from '../src/utils/sleepMath';

describe('addMinutes', () => {
  test('adds minutes within the same day', () => {
    expect(addMinutes(420, 30)).toBe(450);
  });

  test('wraps past midnight', () => {
    expect(addMinutes(1430, 20)).toBe(10); // 23:50 + 20 min = 00:10
  });

  test('wraps backwards before midnight', () => {
    expect(addMinutes(10, -20)).toBe(1430); // 00:10 - 20 min = 23:50
  });

  test('a full day brings you back to the same time', () => {
    expect(addMinutes(600, 24 * 60)).toBe(600);
  });
});

describe('formatTime', () => {
  test('pads hours and minutes with zeros', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(425)).toBe('07:05');
    expect(formatTime(1380)).toBe('23:00');
  });
});

describe('sleepDuration', () => {
  test('a night that crosses midnight', () => {
    expect(sleepDuration(1380, 420)).toBe(480); // 23:00 -> 07:00
  });

  test('a night that starts after midnight', () => {
    expect(sleepDuration(60, 480)).toBe(420); // 01:00 -> 08:00
  });

  test('same bedtime and wake time is zero', () => {
    expect(sleepDuration(1380, 1380)).toBe(0);
  });
});

describe('formatDuration', () => {
  test('formats hours and padded minutes', () => {
    expect(formatDuration(440)).toBe('7:20');
    expect(formatDuration(485)).toBe('8:05');
    expect(formatDuration(45)).toBe('0:45');
  });
});

describe('sleepStages', () => {
  test('splits an 8-hour night into about 18% deep and 22% REM', () => {
    expect(sleepStages(480)).toEqual({ deep: 85, rem: 105, light: 290 });
  });

  test('the three stages always add up to the whole night', () => {
    for (const minutes of [0, 5, 37, 300, 441, 600]) {
      const { deep, rem, light } = sleepStages(minutes);
      expect(deep + rem + light).toBe(minutes);
    }
  });

  test('deep and REM are rounded to 5 minutes', () => {
    const { deep, rem } = sleepStages(441);
    expect(deep % 5).toBe(0);
    expect(rem % 5).toBe(0);
  });
});
