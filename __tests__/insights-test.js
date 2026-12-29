import { goodNights, tagInsights } from '../src/utils/insights';

// A night from bedMin that lasted `hours`, with a quality and tags
let day = 1;
const night = (quality, tags = [], bedMin = 23 * 60, hours = 8) => ({
  date: `2026-11-${String(day++).padStart(2, '0')}`,
  bedMin,
  wakeMin: (bedMin + hours * 60) % (24 * 60),
  quality,
  tags,
});
beforeEach(() => {
  day = 1;
});

describe('tagInsights', () => {
  test('compares how you woke up with a tag and without it', () => {
    const nights = [2, 3, 2].map((q) => night(q, ['coffee'])).concat([4, 4, 5].map((q) => night(q)));
    const [coffee, ...rest] = tagInsights(nights);
    expect(rest).toEqual([]);
    expect(coffee).toMatchObject({ tag: 'coffee', result: 'worse' });
    expect(coffee.qualityWith).toBeCloseTo(7 / 3);
    expect(coffee.qualityWithout).toBeCloseTo(13 / 3);
  });

  test('longer in bed but more tired is worse, not better', () => {
    const nights = [1, 2, 2].map((q) => night(q, ['alcohol'], 1380, 10)).concat([4, 4, 4].map((q) => night(q, [], 1380, 7)));
    expect(tagInsights(nights)[0].result).toBe('worse');
  });

  test('leaves out a tag without 3 nights on each side', () => {
    const few = [4, 4].map((q) => night(q, ['sport'])).concat([3, 3, 3].map((q) => night(q)));
    const almostAlways = [4, 4, 4].map((q) => night(q, ['screens'])).concat([3, 3].map((q) => night(q)));
    expect(tagInsights(few)).toEqual([]);
    expect(tagInsights(almostAlways)).toEqual([]);
  });

  test('less than half a level is about the same', () => {
    const nights = [4, 3, 3].map((q) => night(q, ['sport'])).concat([3, 3, 3].map((q) => night(q)));
    expect(tagInsights(nights)[0].result).toBe('same');
  });

  test('puts the biggest difference first', () => {
    const nights = [
      night(5, ['sport']),
      night(5, ['sport']),
      night(4, ['sport', 'coffee']),
      night(3, ['coffee']),
      night(3, ['coffee']),
      night(3),
      night(3),
    ];
    expect(tagInsights(nights).map((i) => i.tag)).toEqual(['sport', 'coffee']);
  });

  test('a second copy of the same date does not count', () => {
    const copy = night(4, ['sport']);
    const nights = [copy, copy, copy, night(3), night(3), night(3)];
    expect(tagInsights(nights)).toEqual([]);
  });

  test('works with no nights, and with old nights saved without tags', () => {
    expect(tagInsights([])).toEqual([]);
    const old = { date: '2026-10-01', bedMin: 1380, wakeMin: 420, quality: 3 };
    expect(tagInsights([old])).toEqual([]);
  });
});

describe('goodNights', () => {
  // 23:30, 00:00 and 00:30
  const good = () => [1410, 0, 30].map((bed) => night(4, [], bed));

  test('averages the times of the good nights, across midnight too', () => {
    expect(goodNights(good())).toEqual({ ready: true, count: 3, total: 3, good: { bed: 0, wake: 480, minutes: 480 }, others: null });
  });

  test('puts the other nights next to them when there are enough', () => {
    const others = [1, 2, 3].map((q) => night(q, [], 60, 6));
    expect(goodNights([...good(), ...others]).others).toEqual({ bed: 60, wake: 420, minutes: 360 });
  });

  test('says how many good nights are missing', () => {
    expect(goodNights([night(5), night(3), night(2)])).toEqual({ ready: false, count: 1, total: 3, need: 2 });
    expect(goodNights([])).toEqual({ ready: false, count: 0, total: 0, need: 3 });
  });
});
