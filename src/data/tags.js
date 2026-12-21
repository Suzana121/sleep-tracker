import { t } from '../i18n';

// The single list of tags. The labels live in the translation files (src/i18n)
export const TAGS = [
  { id: 'coffee' },
  { id: 'screens' },
  { id: 'sport' },
  { id: 'alcohol' },
  { id: 'heavyMeal' },
];

// 'sport' -> 'Exercise' / 'ספורט'
export function tagLabel(id) {
  return t(`tags.${id}`, { defaultValue: id });
}
