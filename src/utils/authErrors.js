// Firebase מחזיר קודי שגיאה באנגלית. כאן הופכים אותם להודעה ברורה בעברית
const MESSAGES = {
  'auth/invalid-email': 'כתובת האימייל לא תקינה.',
  'auth/missing-password': 'צריך להקליד סיסמה.',
  'auth/weak-password': 'הסיסמה חלשה מדי. צריך לפחות 6 תווים.',
  'auth/email-already-in-use': 'כבר יש חשבון עם האימייל הזה. אפשר להתחבר.',
  'auth/invalid-credential': 'האימייל או הסיסמה לא נכונים.',
  'auth/too-many-requests': 'יותר מדי ניסיונות. חכי כמה דקות ונסי שוב.',
  'auth/network-request-failed': 'אין חיבור לאינטרנט.',
};

export function authErrorMessage(error) {
  return MESSAGES[error.code] || 'משהו השתבש. נסי שוב.';
}
