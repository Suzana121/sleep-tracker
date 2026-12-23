import { healthNight, searchRange } from '../src/utils/healthNight';

// ('21 23:30', '22 01:00', 'deep') in December 2026
function sample(from, to, stage, source = 'watch') {
  const time = (text) => {
    const [day, clock] = text.split(' ');
    const [hour, minute] = clock.split(':').map(Number);
    return new Date(2026, 11, Number(day), hour, minute).getTime();
  };
  return { start: time(from), end: time(to), stage, source };
}

const watchNight = [
  sample('21 23:32', '22 01:00', 'light'),
  sample('22 01:00', '22 02:00', 'deep'),
  sample('22 02:00', '22 02:20', 'awake'),
  sample('22 02:20', '22 04:00', 'rem'),
  sample('22 04:00', '22 07:01', 'light'),
];

test('a night from a watch: rounded times and measured stages', () => {
  expect(healthNight(watchNight, '2026-12-22')).toEqual({
    bedMin: 23 * 60 + 30,
    wakeMin: 7 * 60,
    stages: { deep: 60, rem: 100, light: 269, awake: 20 },
  });
});

test('the watch wins over the phone, and the two are never added up', () => {
  const phone = sample('21 22:00', '22 08:00', 'inBed', 'phone');
  expect(healthNight([phone, ...watchNight], '2026-12-22').stages.deep).toBe(60);
});

test('a phone that only knows the time in bed gives times without stages', () => {
  expect(healthNight([sample('21 22:00', '22 08:00', 'inBed', 'phone')], '2026-12-22')).toEqual({
    bedMin: 22 * 60,
    wakeMin: 8 * 60,
    stages: null,
  });
});

test('a nap on the same day is ignored', () => {
  const nap = sample('22 14:00', '22 15:00', 'asleep');
  expect(healthNight([...watchNight, nap], '2026-12-22').wakeMin).toBe(7 * 60);
});

test('a sleep that ended on another date is not this night', () => {
  expect(healthNight(watchNight, '2026-12-21')).toBeNull();
  expect(healthNight([], '2026-12-22')).toBeNull();
});

test('23:58 rounds to midnight and not to 24:00', () => {
  expect(healthNight([sample('21 23:58', '22 07:00', 'asleep')], '2026-12-22').bedMin).toBe(0);
});

test('the search starts at noon the day before', () => {
  const { from, to } = searchRange('2026-12-22');
  expect([from.getDate(), from.getHours(), to.getDate(), to.getHours()]).toEqual([21, 12, 23, 0]);
});
