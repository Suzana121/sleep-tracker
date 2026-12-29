import en from '../src/i18n/en';
import he from '../src/i18n/he';
import ru from '../src/i18n/ru';
import { russianPlural } from '../src/i18n/plural';
import i18n, { currentLanguage, direction, setLanguage, t } from '../src/i18n';

const PLURAL_FORMS = ['one', 'few', 'many', 'other'];
const isPlural = (value) =>
  typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every((k) => PLURAL_FORMS.includes(k));

// { auth: { email: 'Email' } } -> { 'auth.email': 'Email' }. Lists and plural forms stay whole
function flatten(object, prefix = '') {
  return Object.entries(object).reduce((all, [key, value]) => {
    const path = prefix + key;
    if (typeof value === 'string' || Array.isArray(value) || isPlural(value)) return { ...all, [path]: value };
    return { ...all, ...flatten(value, `${path}.`) };
  }, {});
}

// Every {{placeholder}} a text uses, in all of its plural forms
const placeholders = (value) =>
  [...new Set(JSON.stringify(value).match(/{{\w+}}/g) ?? [])].filter((p) => p !== '{{count}}').sort();

const english = flatten(en);

describe.each([['Hebrew', he], ['Russian', ru]])('%s translation', (_name, language) => {
  const translated = flatten(language);

  test('has exactly the same keys as English', () => {
    expect(Object.keys(translated).sort()).toEqual(Object.keys(english).sort());
  });

  test('keeps the placeholders and the length of the lists', () => {
    for (const [key, value] of Object.entries(english)) {
      expect([key, placeholders(translated[key])]).toEqual([key, placeholders(value)]);
      if (Array.isArray(value)) expect([key, translated[key].length]).toEqual([key, value.length]);
    }
  });
});

test('every Russian plural has all three forms', () => {
  for (const value of Object.values(flatten(ru)).filter(isPlural)) {
    expect(Object.keys(value)).toEqual(['one', 'few', 'many']);
  }
});

test('the Russian plural form follows the last digits', () => {
  expect([1, 21, 101].map(russianPlural)).toEqual(['one', 'one', 'one']);
  expect([2, 4, 23].map(russianPlural)).toEqual(['few', 'few', 'few']);
  expect([0, 5, 11, 12, 14, 20, 111].map(russianPlural)).toEqual(Array(7).fill('many'));
});

describe('the app in Russian', () => {
  const before = i18n.locale;
  beforeAll(() => {
    i18n.locale = 'ru';
  });
  afterAll(() => {
    i18n.locale = before;
  });

  test('t() picks the right plural form', () => {
    const nights = (count) => t('insights.subtitle', { count }).replaceAll('\u00a0', ' '); // see noOrphan
    expect(nights(0)).toContain('0 ночей');
    expect(nights(1)).toContain('1 ночь');
    expect(nights(3)).toContain('3 ночи');
    expect(nights(11)).toContain('11 ночей');
  });
});

test('the language can change while the app is open', () => {
  const before = currentLanguage();
  setLanguage('he');
  expect([t('settings.title'), direction()]).toEqual(['הגדרות', 'rtl']);
  setLanguage('ru');
  expect([t('settings.title'), direction()]).toEqual(['Настройки', 'ltr']);
  setLanguage(null); // back to the phone's language
  expect(currentLanguage()).toBe(before);
});
