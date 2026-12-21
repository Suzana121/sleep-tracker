import { I18n } from 'i18n-js';
import { getLocales } from 'expo-localization';
import en from './en';
import he from './he';

const i18n = new I18n({ en, he });

// The language follows the phone
i18n.locale = getLocales()[0]?.languageCode ?? 'en';
i18n.defaultLocale = 'en';
// A key missing in Hebrew falls back to English instead of showing "[missing ...]"
i18n.enableFallback = true;

export const t = (key, options) => i18n.t(key, options);

// The layout direction comes from the app's language, not from the phone's RTL setting
// (Expo Go can keep the layout left-to-right even on a Hebrew phone).
// The root layout applies it with the `direction` style, and every row and text below follows it.
export const isRTL = i18n.locale === 'he';
export const direction = isRTL ? 'rtl' : 'ltr';
export default i18n;
