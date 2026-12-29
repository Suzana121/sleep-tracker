import { cleanName, isStrongPassword, isValidEmail, needsVerification, passwordChecks } from '../src/utils/signUp';

test('accepts real looking emails, also with spaces around them', () => {
  for (const email of ['dana@example.com', ' dana.levi+sleep@mail.example.co.il ']) {
    expect([email, isValidEmail(email)]).toEqual([email, true]);
  }
});

test('refuses what cannot be an email', () => {
  for (const email of ['', 'dana', 'dana@', '@example.com', 'dana@example', 'da na@example.com', 'a@b@example.com', 'dana@example.', 'dana@.com', 'dana@example..com', 'dana@1.2']) {
    expect([email, isValidEmail(email)]).toEqual([email, false]);
  }
});

test('a password needs 10 characters, letters and a number', () => {
  expect(isStrongPassword('moonlight42')).toBe(true);
  expect(isStrongPassword('לילהטובמאוד42')).toBe(true); // letters in any language
  expect(passwordChecks('moon42').length).toBe(false);
  expect(passwordChecks('moonlightmoon').mix).toBe(false);
  expect(passwordChecks('1234567890').mix).toBe(false);
  expect(isStrongPassword('')).toBe(false);
});

test('cleans the spaces of a name and keeps it short', () => {
  expect(cleanName('  Dana   Levi ')).toBe('Dana Levi');
  expect(cleanName('   ')).toBe('');
  expect(cleanName(undefined)).toBe('');
  expect(cleanName('a'.repeat(50))).toHaveLength(30);
});

test('only new accounts must open the link in the email', () => {
  const account = (creationTime, emailVerified = false) => ({ emailVerified, metadata: { creationTime } });
  expect(needsVerification(null)).toBe(false);
  expect(needsVerification(account('Thu, 31 Dec 2026 10:00:00 GMT'))).toBe(true);
  expect(needsVerification(account('Thu, 31 Dec 2026 10:00:00 GMT', true))).toBe(false);
  expect(needsVerification(account('Mon, 21 Dec 2026 10:00:00 GMT'))).toBe(false); // from before the links
  expect(needsVerification({ emailVerified: false })).toBe(true); // no date: ask, to be safe
});
