import { t } from '../i18n';

// דירוג השינה: מ"גמורה מעייפות" (1) עד "ערנית לגמרי" (5). במסד הנתונים נשמר רק המספר
export const QUALITY_LEVELS = [1, 2, 3, 4, 5];
const FACES = { 1: '😫', 2: '🥱', 3: '😐', 4: '🙂', 5: '😄' };

// גם ממוצע (3.4) הופך לפרצוף הקרוב אליו
const level = (value) => Math.min(5, Math.max(1, Math.round(value)));

// 3 -> '😐'
export function qualityFace(value) {
  return FACES[level(value)];
}

// 3 -> 'בסדר' / 'Okay'
export function qualityLabel(value) {
  return t(`quality.${level(value)}`);
}
