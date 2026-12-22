import { tagInsights, MIN_NIGHTS } from '../src/utils/insights';

// A night that lasted `hours`, with a quality and tags. Bedtime is always 23:00
let day = 1;
const night = (hours, quality, tags = []) => ({
  date: `2026-11-${String(day++).padStart(2, '0')}`,
  bedMin: 23 * 60,
  wakeMin: (23 * 60 + hours * 60) % (24 * 60),
  quality,
  tags,
});

const find = (list, tag) => list.find((i) => i.tag === tag);

describe('tagInsights', () => {
  test('compares nights with a tag to nights without it', () => {
    const nights = [
      night(6, 2, ['coffee']),
      night(6.5, 3, ['coffee']),
      night(5.5, 2, ['coffee']),
      night(8, 4),
      night(7.5, 4),
      night(8.5, 5),
    ];
    const coffee = find(tagInsights(nights).ready, 'coffee');
    expect(coffee.nightsWith).toBe(3);
    expect(coffee.nightsWithout).toBe(3);
    expect(coffee.minutesDiff).toBe(-120); // 6:00 vs 8:00 on average
    expect(coffee.isSmall).toBe(false);
    expect(coffee.qualityWith).toBeCloseTo(7 / 3);
    expect(coffee.qualityWithout).toBeCloseTo(13 / 3);
  });

  test(`needs at least ${MIN_NIGHTS} nights on each side`, () => {
    const nights = [night(6, 3, ['sport']), night(6, 3, ['sport']), night(8, 4), night(8, 4), night(8, 4)];
    const { ready, waiting } = tagInsights(nights);
    expect(find(ready, 'sport')).toBeUndefined();
    expect(find(waiting, 'sport')).toMatchObject({ needWith: 1, needWithout: 0 });
  });

  test('a tag on almost every night needs more nights without it', () => {
    const nights = [1, 2, 3, 4].map(() => night(7, 3, ['screens'])).concat(night(8, 4));
    expect(find(tagInsights(nights).waiting, 'screens')).toMatchObject({ needWith: 0, needWithout: 2 });
  });

  test('marks a difference under 10 minutes as small', () => {
    const nights = [
      night(7, 3, ['alcohol']),
      night(7, 3, ['alcohol']),
      night(7.25, 3, ['alcohol']),
      night(7, 3),
      night(7, 3),
      night(7, 3),
    ];
    const alcohol = find(tagInsights(nights).ready, 'alcohol');
    expect(alcohol.minutesDiff).toBe(5);
    expect(alcohol.isSmall).toBe(true);
  });

  test('puts the biggest difference first', () => {
    const nights = [
      night(8, 4, ['sport']),
      night(8, 4, ['sport', 'coffee']),
      night(5, 2, ['coffee']),
      night(5, 2, ['coffee']),
      night(7, 3, ['sport']),
      night(7, 3),
    ];
    const tags = tagInsights(nights).ready.map((i) => i.tag);
    expect(tags).toEqual(['sport', 'coffee']); // sport: +120 min, coffee: -80 min
  });

  test('works for a new user with no nights', () => {
    const { ready, waiting } = tagInsights([]);
    expect(ready).toEqual([]);
    expect(waiting).toHaveLength(5);
    expect(waiting[0]).toMatchObject({ needWith: MIN_NIGHTS, needWithout: MIN_NIGHTS });
  });

  test('handles old nights saved without tags', () => {
    const old = { date: '2026-10-01', bedMin: 1380, wakeMin: 420, quality: 3 };
    expect(() => tagInsights([old])).not.toThrow();
  });
});
