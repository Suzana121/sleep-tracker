import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase';
import { deleteAccount as deleteAccountOf } from '../services/accountService';

// 1. יוצרים "ערוץ" ריק. הערך שלו ייקבע ב-Provider
const AuthContext = createContext(null);

// 2. ה-Provider עוטף את כל האפליקציה ומחזיק את המשתמשת המחוברת
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // בהתחלה עוד לא יודעים אם יש חיבור שמור בטלפון. עד ש-Firebase עונה, לא מציגים אף מסך
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Firebase קורא לפונקציה הזו בכל שינוי: בפתיחת האפליקציה, אחרי התחברות ואחרי התנתקות
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser); // null כשאף אחת לא מחוברת
      setInitializing(false);
    });
    // פונקציית ניקוי: מפסיקים להאזין כשהקומפוננטה יוצאת מהמסך
    return unsubscribe;
  }, []);

  // שלוש הפעולות לא מעדכנות את user בעצמן. onAuthStateChanged כבר יעשה את זה
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email.trim(), password);
  }

  function register(email, password) {
    return createUserWithEmailAndPassword(auth, email.trim(), password);
  }

  // שולח מייל עם קישור לבחירת סיסמה חדשה
  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email.trim());
  }

  function logout() {
    return signOut(auth);
  }

  // Deletes the nights and the account. Then onAuthStateChanged logs out, like the others
  function deleteAccount(password) {
    return deleteAccountOf(auth.currentUser, password);
  }

  const value = { user, initializing, login, register, resetPassword, logout, deleteAccount };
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
