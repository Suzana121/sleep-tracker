import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { connectHealth, healthApp } from '../services/healthService';

const STORAGE_KEY = 'healthConnected';
const HealthContext = createContext(null);

// Holds whether she wants to use the phone's health app. `connected` is true / false,
// or null = she wasn't asked yet, and then the app asks before the dashboard.
// Like the language, it's saved on the phone and not in the cloud: the permission belongs to a device
export function HealthProvider({ children }) {
  const [connected, setConnected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => setConnected(saved === null ? null : saved === 'true'))
      .catch((e) => console.log('Health setting load error:', e))
      .finally(() => setLoading(false));
  }, []);

  // Turning it on shows the health app's permission screen, the first time only.
  // Throws if that fails, and then nothing changes
  async function changeConnected(next) {
    if (next) await connectHealth();
    setConnected(next);
    await AsyncStorage.setItem(STORAGE_KEY, String(next)).catch((e) => console.log('Health setting save error:', e));
  }

  // A new account is asked again, also on a phone where another account already chose
  async function askAgain() {
    setConnected(null);
    await AsyncStorage.removeItem(STORAGE_KEY).catch((e) => console.log('Health setting clear error:', e));
  }

  const value = {
    loading,
    connected: healthApp !== null && connected === true,
    needsChoice: healthApp !== null && connected === null,
    changeConnected,
    askAgain,
  };
  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) throw new Error('useHealth must be used inside HealthProvider');
  return context;
}
