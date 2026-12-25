import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clampGoal, DEFAULT_GOAL, parseGoal } from '../utils/goal';

const STORAGE_KEY = 'sleepGoal';
const GoalContext = createContext(null);

// Holds the sleep goal picked in Settings, in minutes. 8 hours until she picks another one.
// Like the language, it's saved on the phone and not in the cloud
export function GoalProvider({ children }) {
  const [goal, setGoal] = useState(DEFAULT_GOAL);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => setGoal(parseGoal(saved)))
      .catch((e) => console.log('Goal load error:', e));
  }, []);

  function changeGoal(next) {
    const minutes = clampGoal(next);
    setGoal(minutes);
    AsyncStorage.setItem(STORAGE_KEY, String(minutes)).catch((e) => console.log('Goal save error:', e));
  }

  return <GoalContext.Provider value={{ goal, changeGoal }}>{children}</GoalContext.Provider>;
}

export function useGoal() {
  const context = useContext(GoalContext);
  if (!context) throw new Error('useGoal must be used inside GoalProvider');
  return context;
}
