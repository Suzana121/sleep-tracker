import { createContext, useContext, useState } from 'react';
import { cleanName } from '../utils/signUp';

// The web demo's version of AuthContext.js: always signed in, without Firebase.
// The screens for signing up, logging out and deleting the account are never opened there
const DEMO_USER = { uid: 'demo', email: '' };
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [name, setName] = useState('Maya');

  async function changeName(next) {
    setName(cleanName(next));
  }

  const value = { user: DEMO_USER, name, mustVerify: false, linkFailed: false, initializing: false, changeName };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
