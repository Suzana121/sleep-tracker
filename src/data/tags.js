import { t } from '../i18n';
import { colors } from '../theme';

// The single list of tags. The labels live in the translation files (src/i18n).
// The icon (from Ionicons) and its color tell the tags apart on the Insights screen
export const TAGS = [
  { id: 'coffee', icon: 'cafe-outline', color: colors.tagCoffee },
  { id: 'screens', icon: 'phone-portrait-outline', color: colors.tagScreens },
  { id: 'sport', icon: 'barbell-outline', color: colors.tagSport },
  { id: 'alcohol', icon: 'wine-outline', color: colors.tagAlcohol },
  { id: 'heavyMeal', icon: 'restaurant-outline', color: colors.tagHeavyMeal },
  { id: 'stress', icon: 'flash-outline', color: colors.tagStress },
  { id: 'nap', icon: 'partly-sunny-outline', color: colors.tagNap },
  { id: 'windDown', icon: 'book-outline', color: colors.tagWindDown },
  { id: 'unwell', icon: 'medkit-outline', color: colors.tagUnwell },
];

export const findTag = (id) => TAGS.find((tag) => tag.id === id);

// 'sport' -> 'Exercise' / 'ספורט'
export function tagLabel(id) {
  return t(`tags.${id}`, { defaultValue: id });
}
