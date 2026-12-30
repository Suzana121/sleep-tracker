import { demoNights } from '../src/data/demoNights';
import { TAGS } from '../src/data/tags';
import { goodNights, tagInsights } from '../src/utils/insights';
import { sleepDuration } from '../src/utils/sleepMath';

const nights = demoNights('2027-01-05');

test('30 nights, the newest first, going back over the new year', () => {
  expect(nights).toHaveLength(30);
  expect(nights[0].date).toBe('2027-01-05');
  const dates = nights.map((n) => n.date);
  expect(new Set(dates).size).toBe(30);
  expect(dates).toEqual([...dates].sort().reverse());
  expect(dates).toContain('2026-12-30');
});

test('every night is one the app could have saved', () => {
  const known = TAGS.map((tag) => tag.id);
  for (const night of nights) {
    expect(night.id).toBe(night.date);
    expect(night.durationMin).toBe(sleepDuration(night.bedMin, night.wakeMin));
    expect(night.quality).toBeGreaterThanOrEqual(1);
    expect(night.quality).toBeLessThanOrEqual(5);
    expect(known).toEqual(expect.arrayContaining(night.tags));
    if (night.stages) {
      const { deep, rem, light, awake } = night.stages;
      expect(deep + rem + light + awake).toBe(night.durationMin);
      expect(awake).toBeGreaterThanOrEqual(0);
    }
  }
});

test('the Insights screen has something to show', () => {
  const result = Object.fromEntries(tagInsights(nights).map((i) => [i.tag, i.result]));
  expect(result).toMatchObject({ coffee: 'worse', stress: 'worse', sport: 'better', windDown: 'better' });
  expect(goodNights(nights).ready).toBe(true);
});
