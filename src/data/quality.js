import { colors } from '../theme';

// The battery's color, one for every 20%
const COLORS = [colors.quality1, colors.quality2, colors.quality3, colors.quality4, colors.quality5];

export function qualityColor(value) {
  return COLORS[Math.min(5, Math.max(1, Math.ceil(value))) - 1];
}
