import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { currentLanguage } from '../i18n';
import { deleteAccount as deleteAccountOf } from '../services/accountService';
import { cleanName, needsVerification } from '../utils/signUp';
import { useHealth } from './HealthContext';

// 1. יוצרים "ערוץ" ריק. הערך שלו ייקבע ב-Provider
const AuthContext = createContext(null);

// 2. ה-Provider עוטף את כל האפליקציה ומחזיק את המשתמשת המחוברת
export function AuthProvider({ children }) {
  const { askAgain } = useHealth();
  const [user, setUser] = useState(null);
  // Firebase changes the name and "email verified" inside the same user object, and React doesn't notice that.
  // So they are kept here too
  const [name, setName] = useState('');
  const [mustVerify, setMustVerify] = useState(false);
  const [linkFailed, setLinkFailed] = useState(false); // the account was created, but the email wasn't sent
  // בהתחלה עוד לא יודעים אם יש חיבור שמור בטלפון. עד ש-Firebase עונה, לא מציגים אף מסך
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Firebase קורא לפונקציה הזו בכל שינוי: בפתיחת האפליקציה, אחרי התחברות ואחרי התנתקות
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser); // null כשאף אחת לא מחוברת
      setName(firebaseUser?.displayName ?? '');
      setMustVerify(needsVerification(firebaseUser));
      setLinkFailed(false);
      setInitializing(false);
    });
    // פונקציית ניקוי: מפסיקים להאזין כשהקומפוננטה יוצאת מהמסך
    return unsubscribe;
  }, []);

  // login, register ו-logout לא מעדכנות את user בעצמן. onAuthStateChanged כבר יעשה את זה
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email.trim(), password);
  }

  // Firebase writes its emails in this language
  function setEmailLanguage() {
    auth.languageCode = currentLanguage();
  }

  async function register(newName, email, password) {
    const { user: created } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    // The account exists now, so a problem from here on must not look like a failed sign-up:
    // the name can be written in Settings, and the link can be sent again
    await askAgain();
    await changeName(newName).catch((e) => console.log('Name save error:', e.code));
    setEmailLanguage();
    await sendEmailVerification(created).catch((e) => {
      console.log('Verification email error:', e.code);
      setLinkFailed(true);
    });
  }

  async function changeName(next) {
    const clean = cleanName(next);
    await updateProfile(auth.currentUser, { displayName: clean });
    setName(clean);
  }

  async function resendLink() {
    setEmailLanguage();
    await sendEmailVerification(auth.currentUser);
    setLinkFailed(false);
  }

  // Asks Firebase if the link was opened. Returns the answer, and when it's yes the root layout moves on
  async function checkVerified() {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const verified = !needsVerification(auth.currentUser);
    if (verified) setMustVerify(false);
    return verified;
  }

  // שולח מייל עם קישור לבחירת סיסמה חדשה
  function resetPassword(email) {
    setEmailLanguage();
    return sendPasswordResetEmail(auth, email.trim());
  }

  function logout() {
    return signOut(auth);
  }

  // Deletes the nights and the account. Then onAuthStateChanged logs out, like the others
  function deleteAccount(password) {
    return deleteAccountOf(auth.currentUser, password);
  }

  const value = {
    user, name, mustVerify, linkFailed, initializing,
    login, register, changeName, resendLink, checkVerified, resetPassword, logout, deleteAccount,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. custom hook: כל מסך כותב useAuth() ומקבל את הכל
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
