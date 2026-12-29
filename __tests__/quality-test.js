import { qualityColor } from '../src/data/quality';
import { TAGS } from '../src/data/tags';
import en from '../src/i18n/en';
import { cellFills, moveQuality, qualityAt, qualityPercent } from '../src/utils/quality';

test('the percent of old whole ratings, of halves and of averages', () => {
  expect([1, 3, 5].map(qualityPercent)).toEqual([20, 60, 100]);
  expect(qualityPercent(3.5)).toBe(70);
  expect(qualityPercent(3.24)).toBe(65);
});

test('the finger picks the cell under it, from the right in Hebrew', () => {
  expect(qualityAt(65, 100, false)).toBe(3.5);
  expect(qualityAt(65, 100, true)).toBe(2);
  expect(qualityAt(35, 100, true)).toBe(3.5);
});

test('past the ends it stays between one cell and full', () => {
  expect(qualityAt(-20, 100, false)).toBe(0.5);
  expect(qualityAt(140, 100, false)).toBe(5);
  expect(qualityAt(140, 100, true)).toBe(0.5);
  expect(qualityAt(10, 0, false)).toBeNull(); // not measured yet
});

test('one step at a time for screen readers', () => {
  expect(moveQuality(3, 1)).toBe(3.5);
  expect(moveQuality(5, 1)).toBe(5);
  expect(moveQuality(0.5, -1)).toBe(0.5);
});

test('ten cells on the Log screen, five with a half one elsewhere', () => {
  expect(cellFills(3.5, 10).filter((fill) => fill > 0)).toHaveLength(7);
  expect(cellFills(3.5, 5)).toEqual([1, 1, 1, 0.5, 0]);
});

test('the color changes every 20%', () => {
  expect(new Set([1, 2, 3, 4, 5].map(qualityColor)).size).toBe(5);
  expect(qualityColor(0.5)).toBe(qualityColor(1));
  expect(qualityColor(3.5)).toBe(qualityColor(4));
});

test('every tag has an icon, a color, a name and a text for Insights', () => {
  for (const { id, icon, color } of TAGS) {
    expect({ id, ok: Boolean(icon && color && en.tags[id] && en.insights.after[id]) }).toEqual({ id, ok: true });
  }
});
