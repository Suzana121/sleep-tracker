import { t } from '../i18n';
import { colors } from '../theme';

// דירוג השינה: מ"גמורה מעייפות" (1) עד "ערנית לגמרי" (5). במסד הנתונים נשמר רק המספר
export const QUALITY_LEVELS = [1, 2, 3, 4, 5];
const COLORS = {
  1: colors.quality1,
  2: colors.quality2,
  3: colors.quality3,
  4: colors.quality4,
  5: colors.quality5,
};

// גם ממוצע (3.4) הופך לדרגה הקרובה אליו
export const qualityLevel = (value) => Math.min(5, Math.max(1, Math.round(value)));

// The battery's color for this rating
export function qualityColor(value) {
  return COLORS[qualityLevel(value)];
}

// 3 -> 'בסדר' / 'Okay'
export function qualityLabel(value) {
  return t(`quality.${qualityLevel(value)}`);
}
