import { keepLeftToRight, t } from '../i18n';
import { formatDuration } from './sleepMath';

// The difference from the night before, in words: 20 -> '+0:20 vs. the night before'
export function changeText(minutes) {
  if (minutes === null) return '';
  if (minutes === 0) return t('dashboard.sameAsBefore');
  const sign = minutes > 0 ? '+' : '−';
  return t('dashboard.changeFromBefore', { change: keepLeftToRight(sign + formatDuration(Math.abs(minutes))) });
}

// 42 -> '42 min', 80 -> '1 h 20 min', 120 -> '2 h'
export function formatDifference(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return t('insights.min', { m });
  if (m === 0) return t('insights.h', { h });
  return t('insights.hMin', { h, m });
}
