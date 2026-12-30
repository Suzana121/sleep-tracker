import { I18n } from 'i18n-js';
import { getLocales } from 'expo-localization';
import en from './en';
import he from './he';
import ru from './ru';
import { russianPlural } from './plural';
import { isDemo } from '../demo';
import { noOrphan } from '../utils/noOrphan';

const i18n = new I18n({ en, he, ru });

// The languages in Settings, each written in its own language
export const LANGUAGES = [
  { code: 'he', name: 'עברית' },
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
];
export const isSupported = (code) => LANGUAGES.some((language) => language.code === code);

function phoneLanguage() {
  if (isDemo) return 'en'; // like the site around it
  const code = getLocales()[0]?.languageCode;
  return isSupported(code) ? code : 'en';
}

// 'he' / 'en' / 'ru', or null to follow the phone. Screens don't call this:
// they use changeLanguage from LanguageContext, which also redraws the app and remembers the choice
export function setLanguage(code) {
  i18n.locale = code ?? phoneLanguage();
}
export const currentLanguage = () => i18n.locale;

setLanguage(null);
i18n.defaultLocale = 'en';
// A key missing in Hebrew or Russian falls back to English instead of showing "[missing ...]"
i18n.enableFallback = true;

// Russian has its own plural forms. Hebrew and English use the default ones ('one' and 'other')
i18n.pluralization.register('ru', (_i18n, count) => [russianPlural(count)]);

// Lists (the days, the months) come back as they are
export function t(key, options) {
  const text = i18n.t(key, options);
  return typeof text === 'string' ? noOrphan(text) : text;
}

// The layout direction comes from the app's language, not from the phone's RTL setting
// (Expo Go can keep the layout left-to-right even on a Hebrew phone).
// The root layout applies it with the `direction` style, and every row and text below follows it.
// Functions and not constants, because the language can change while the app is open.
export const isRTL = () => i18n.locale === 'he';
export const direction = () => (isRTL() ? 'rtl' : 'ltr');

// Keeps a number with a sign in front in its own order inside a Hebrew sentence: '−1:45'.
// Without it the sign has no direction of its own, follows the Hebrew, and jumps to the right of the number.
// The two characters are invisible: "start a left-to-right piece" and "end it"
export const keepLeftToRight = (text) => (isRTL() ? `\u2066${text}\u2069` : text);

export default i18n;
