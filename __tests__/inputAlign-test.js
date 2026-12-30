import { Platform } from 'react-native';
import { setLanguage } from '../src/i18n';
import { inputAlign } from '../src/utils/inputAlign';

afterEach(() => {
  setLanguage(null);
  jest.restoreAllMocks();
});

const sideOn = (os, language) => {
  jest.replaceProperty(Platform, 'OS', os);
  setLanguage(language);
  return inputAlign();
};

test('a text field starts from the right in Hebrew on Android', () => {
  expect(sideOn('android', 'he')).toBe('right');
});

test('in the other languages it starts from the left', () => {
  expect([sideOn('android', 'en'), sideOn('android', 'ru')]).toEqual(['left', 'left']);
});

test('on iPhone it stays "left", which iPhone turns around in Hebrew by itself', () => {
  expect(sideOn('ios', 'he')).toBe('left');
});
