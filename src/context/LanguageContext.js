import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Font from 'expo-font';
import { currentLanguage, isSupported, setLanguage } from '../i18n';
import { fontFiles } from '../fonts';
import { refreshReminder, refreshReminderOnStart } from '../services/reminderService';

const STORAGE_KEY = 'language';
const LanguageContext = createContext(null);

// Switches the texts and loads the font that language needs.
// A font that fails to load falls back to the system font instead of blocking the app
async function applyLanguage(choice) {
  setLanguage(choice);
  await Font.loadAsync(fontFiles()).catch((e) => console.log('Font load error:', e));
}

// Holds the language picked in Settings. `choice` is 'he' / 'en' / 'ru', or null = same as the phone.
// Like the reminder, it's saved on the phone and not in the cloud
export function LanguageProvider({ children }) {
  const [choice, setChoice] = useState(null);
  const [language, setCurrent] = useState(null); // null until the saved choice and the font are loaded

  useEffect(() => {
    async function start() {
      const saved = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
      const valid = isSupported(saved) ? saved : null;
      await applyLanguage(valid);
      setChoice(valid);
      setCurrent(currentLanguage());
      refreshReminderOnStart().catch((e) => console.log('Reminder refresh error:', e)); // needs the language for its text
    }
    start();
  }, []);

  async function changeLanguage(next) {
    await applyLanguage(next);
    setChoice(next);
    setCurrent(currentLanguage());
    try {
      if (next) await AsyncStorage.setItem(STORAGE_KEY, next);
      else await AsyncStorage.removeItem(STORAGE_KEY);
      await refreshReminder(); // a reminder that is already scheduled still has the old language
    } catch (e) {
      console.log('Language save error:', e);
    }
  }

  return <LanguageContext.Provider value={{ choice, language, changeLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
