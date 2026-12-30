import {
  Heebo_200ExtraLight,
  Heebo_300Light,
  Heebo_400Regular,
  Heebo_500Medium,
  Heebo_600SemiBold,
  Heebo_700Bold,
  Heebo_800ExtraBold,
} from '@expo-google-fonts/heebo';
import {
  Roboto_200ExtraLight,
  Roboto_300Light,
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
  Roboto_800ExtraBold,
} from '@expo-google-fonts/roboto';
import { isDemo } from './demo';
import i18n from './i18n';

// Heebo is a Hebrew and Latin font with no Russian letters. Its Latin letters come from Roboto,
// and Roboto does have Russian ones, so Russian uses Roboto and the app keeps the same look.
// (On Android a custom font ignores fontWeight, so each weight is its own font file.)
const heebo = {
  200: ['Heebo_200ExtraLight', Heebo_200ExtraLight], // the big thin numbers
  300: ['Heebo_300Light', Heebo_300Light],
  400: ['Heebo_400Regular', Heebo_400Regular],
  500: ['Heebo_500Medium', Heebo_500Medium],
  600: ['Heebo_600SemiBold', Heebo_600SemiBold],
  700: ['Heebo_700Bold', Heebo_700Bold],
  800: ['Heebo_800ExtraBold', Heebo_800ExtraBold],
};
const roboto = {
  200: ['Roboto_200ExtraLight', Roboto_200ExtraLight],
  300: ['Roboto_300Light', Roboto_300Light],
  400: ['Roboto_400Regular', Roboto_400Regular],
  500: ['Roboto_500Medium', Roboto_500Medium],
  600: ['Roboto_600SemiBold', Roboto_600SemiBold],
  700: ['Roboto_700Bold', Roboto_700Bold],
  800: ['Roboto_800ExtraBold', Roboto_800ExtraBold],
};
const family = () => (i18n.locale === 'ru' ? roboto : heebo);

// { Heebo_400Regular: file, ... } for Font.loadAsync. Only the font this language needs is loaded
export const fontFiles = () => Object.fromEntries(Object.values(family()));

// The font name for a fontWeight: '700' -> 'Heebo_700Bold'. Weights without a file use the closest one.
export function fontFor(weight = '400') {
  const w = Number(weight === 'bold' ? 700 : weight === 'normal' ? 400 : weight) || 400;
  const closest = Object.keys(family()).reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  const name = family()[closest][0];
  // A phone picks a font of its own for letters this one doesn't have (Русский in Heebo). A browser would pick a serif one
  return isDemo ? `${name}, sans-serif` : name;
}
