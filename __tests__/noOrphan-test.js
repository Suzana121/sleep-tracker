import { noOrphan } from '../src/utils/noOrphan';

const shown = (text) => noOrphan(text).replaceAll('\u00a0', '~');

test('the last two words stay together', () => {
  expect(shown('Tap to try again.')).toBe('Tap to try~again.');
  expect(shown('one two three four\nfive six seven eight')).toBe('one two three~four\nfive six seven~eight');
});

test('short texts and two long words stay as they are', () => {
  expect(shown('Last 7 days')).toBe('Last 7 days');
  expect(shown('')).toBe('');
  expect(shown('a b extraordinarily complicated')).toBe('a b extraordinarily complicated');
});
