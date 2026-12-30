import { currentLanguage, setLanguage } from '../src/i18n';
import { changeText } from '../src/utils/changeText';

const before = currentLanguage();
afterAll(() => setLanguage(before));

test('in Hebrew the sign and the number are kept together, left to right', () => {
  setLanguage('he');
  expect(changeText(-105)).toBe('\u2066−1:45\u2069 מהלילה הקודם');
  expect(changeText(25)).toBe('\u2066+0:25\u2069 מהלילה הקודם');
});

test('English and Russian get no invisible characters', () => {
  const shown = (minutes) => changeText(minutes).replaceAll('\u00a0', ' '); // see noOrphan
  setLanguage('en');
  expect(shown(-105)).toBe('−1:45 vs. the night before');
  expect(shown(25)).toBe('+0:25 vs. the night before');
  setLanguage('ru');
  expect(shown(-105)).toBe('−1:45 по сравнению с предыдущей ночью');
  expect(shown(25)).toBe('+0:25 по сравнению с предыдущей ночью');
});

test.each(['he', 'en', 'ru'])('no change has no sign, and no night before has no text (%s)', (language) => {
  setLanguage(language);
  expect(changeText(0)).not.toMatch(/[+−\u2066\u2069]/);
  expect(changeText(null)).toBe('');
});
