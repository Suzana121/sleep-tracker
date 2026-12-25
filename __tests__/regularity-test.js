import { sleepRegularity } from '../src/utils/regularity';
import { addDays } from '../src/utils/dateMath';

const TODAY = '2026-12-24';
// One night a day, newest first, from [bedMin, wakeMin] pairs
const nightsFrom = (times) =>
  times.map(([bedMin, wakeMin], i) => ({ date: addDays(TODAY, -i), bedMin, wakeMin }));
const repeat = (count, pair) => Array.from({ length: count }, () => pair);

test('no nights: seven are needed', () => {
  expect(sleepRegularity([], TODAY)).toEqual({ ready: false, need: 7 });
});

test('says how many nights are missing', () => {
  expect(sleepRegularity(nightsFrom(repeat(5, [1380, 420])), TODAY)).toEqual({ ready: false, need: 2 });
});

test('the same times every night are steady, with no deviation', () => {
  expect(sleepRegularity(nightsFrom(repeat(7, [1380, 420])), TODAY)).toEqual({
    ready: true,
    count: 7,
    level: 'steady',
    bed: { average: 1380, deviation: 0 },
    wake: { average: 420, deviation: 0 },
  });
});

test('bedtimes on both sides of midnight average to midnight', () => {
  const times = Array.from({ length: 8 }, (_, i) => [i % 2 ? 1410 : 30, 420]); // 23:30 and 00:30
  const { bed, level } = sleepRegularity(nightsFrom(times), TODAY);
  expect(bed).toEqual({ average: 0, deviation: 30 });
  expect(level).toBe('fairly'); // 32 minutes before rounding
});

test('works for someone who sleeps during the day', () => {
  const times = Array.from({ length: 8 }, (_, i) => [i % 2 ? 690 : 750, 1140]); // 11:30 and 12:30
  expect(sleepRegularity(nightsFrom(times), TODAY).bed).toEqual({ average: 720, deviation: 30 });
});

test('the time that moves more decides the level', () => {
  const times = Array.from({ length: 8 }, (_, i) => [1380, i % 2 ? 360 : 540]); // waking at 06:00 or 09:00
  const result = sleepRegularity(nightsFrom(times), TODAY);
  expect(result.level).toBe('varied');
  expect(result.bed.deviation).toBe(0);
});

test('only the last 14 days count, and one night per date', () => {
  const nights = nightsFrom(repeat(20, [1380, 420]));
  expect(sleepRegularity(nights, TODAY).count).toBe(14);
  expect(sleepRegularity(nights.slice(14), TODAY)).toEqual({ ready: false, need: 7 });
  const sameDate = repeat(9, { date: TODAY, bedMin: 1380, wakeMin: 420 });
  expect(sleepRegularity(sameDate, TODAY)).toEqual({ ready: false, need: 6 });
});
