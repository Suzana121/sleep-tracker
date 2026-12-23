import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import LinkCard from './LinkCard';
import { loadReminder } from '../services/reminderService';
import { formatTime } from '../utils/sleepMath';
import { t } from '../i18n';

// The reminder's row on the dashboard: shows if it's on and when, and opens its own screen
export default function ReminderLink() {
  const [reminder, setReminder] = useState(null);

  const load = useCallback(() => {
    loadReminder()
      .then(setReminder)
      .catch((e) => console.log('Reminder load error:', e));
  }, []);
  // Once when it appears, and again on every return, because the reminder may have just changed.
  // (Both are needed: see the first load in DashboardScreen)
  useEffect(load, [load]);
  useFocusEffect(load);

  return (
    <LinkCard
      icon="notifications-outline"
      title={t('reminder.title')}
      text={reminder?.enabled ? t('reminder.onAt', { time: formatTime(reminder.minutes) }) : t('reminder.off')}
      onPress={() => router.push('/reminder')}
    />
  );
}
