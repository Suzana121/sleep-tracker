// Which plural form Russian uses for a number. It depends on the last digits:
// 1, 21, 31 -> 'one' (ночь) · 2-4, 22-24 -> 'few' (ночи) · 0, 5-20, 25-30 -> 'many' (ночей)
export function russianPlural(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return 'one';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'few';
  return 'many';
}
