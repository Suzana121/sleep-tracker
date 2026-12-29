// The checks of the sign-up form. Plain functions, so they are easy to test.
// They help before anything is sent. The real gates are Firebase's: the link in the email,
// and the password policy set in the Firebase Console

export const MIN_PASSWORD = 10;
export const MAX_NAME = 30;

// something@something.something, with no spaces. Only the link we send can tell if the address really exists
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.\d]{2,}$/.test(email.trim());
}

// { length, mix }: true = this rule is met
export function passwordChecks(password) {
  return {
    length: password.length >= MIN_PASSWORD,
    mix: /[a-z\u0080-\uffff]/i.test(password) && /\d/.test(password), // any language's letters
  };
}

export const isStrongPassword = (password) => Object.values(passwordChecks(password)).every(Boolean);

// '  Dana   Levi ' -> 'Dana Levi'
export function cleanName(name) {
  return (name ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_NAME).trim();
}

// Accounts from before the app sent a link never got one, so they aren't locked out
const LINKS_SINCE = Date.parse('2026-12-29T00:00:00Z');

export function needsVerification(user) {
  if (!user || user.emailVerified) return false;
  return !(Date.parse(user.metadata?.creationTime) < LINKS_SINCE);
}
