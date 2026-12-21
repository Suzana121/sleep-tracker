import { t } from '../i18n';

// Firebase returns error codes like 'auth/invalid-credential'. Turn them into a readable message
export function authErrorMessage(error) {
  return t(`auth.errors.${error.code}`, { defaultValue: t('auth.errors.default') });
}
