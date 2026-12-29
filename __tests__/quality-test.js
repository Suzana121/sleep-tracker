import { QUALITY_LEVELS, qualityColor, qualityLevel } from '../src/data/quality';
import { TAGS } from '../src/data/tags';
import en from '../src/i18n/en';

test('an average goes to the nearest level, and never outside 1 to 5', () => {
  expect(qualityLevel(3.4)).toBe(3);
  expect(qualityLevel(3.5)).toBe(4);
  expect(qualityLevel(0)).toBe(1);
  expect(qualityLevel(6)).toBe(5);
});

test('every level has a color of its own', () => {
  const found = QUALITY_LEVELS.map(qualityColor);
  expect(found.every(Boolean)).toBe(true);
  expect(new Set(found).size).toBe(QUALITY_LEVELS.length);
});

test('every tag has an icon, a color, a name and a text for Insights', () => {
  for (const { id, icon, color } of TAGS) {
    expect({ id, ok: Boolean(icon && color && en.tags[id] && en.insights.after[id]) }).toEqual({ id, ok: true });
  }
});
