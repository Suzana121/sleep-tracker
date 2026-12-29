// How rested you woke up. It is saved as a number up to 5, and shown as a battery and a percent:
// 5 = 100%. Nights from before the battery have whole numbers (1 = 20%), the battery adds the halves between

const MAX_QUALITY = 5;
export const QUALITY_STEP = 0.5; // one cell of the battery on the Log screen: 10%

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// 3.5 -> 70. Works for an average too
export function qualityPercent(value) {
  return Math.round((clamp(value, 0, MAX_QUALITY) / MAX_QUALITY) * 100);
}

// One step up or down, for screen readers. Never empty: the lowest is one cell
export function moveQuality(value, steps) {
  return clamp(value + steps * QUALITY_STEP, QUALITY_STEP, MAX_QUALITY);
}

// Where the finger is on a battery `width` wide -> the quality up to the cell under it.
// x is always measured from the left, but in Hebrew the battery fills from the right
export function qualityAt(x, width, rtl) {
  if (width <= 0) return null;
  const part = (rtl ? width - x : x) / width;
  return clamp(Math.ceil((part * MAX_QUALITY) / QUALITY_STEP) * QUALITY_STEP, QUALITY_STEP, MAX_QUALITY);
}

// How full each cell is, from 0 to 1: 3.5 in 5 cells -> [1, 1, 1, 0.5, 0]
export function cellFills(value, cells) {
  const full = (clamp(value, 0, MAX_QUALITY) / MAX_QUALITY) * cells;
  return Array.from({ length: cells }, (_, i) => clamp(full - i, 0, 1));
}
