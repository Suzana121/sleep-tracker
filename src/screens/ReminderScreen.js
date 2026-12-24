import { useEffect, useState } from 'react';
import Appear from '../components/Appear';
import { ScrollView, StyleSheet } from 'react-native';
import ReminderCard from '../components/ReminderCard';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { getNights } from '../services/sleepService';
import { suggestedReminder, typicalBedtime } from '../utils/reminder';
import { t } from '../i18n';
import { spacing } from '../theme';

// The bedtime reminder on its own screen, opened from the dashboard
export default function ReminderScreen() {
  const { user } = useAuth();
  const [nights, setNights] = useState([]);

  // The nights are only needed for the suggested time, so an error just means the default time
  useEffect(() => {
    let active = true;
    getNights(user.uid)
      .then((data) => {
        if (active) setNights(data);
      })
      .catch((e) => console.log('Reminder nights error:', e));
    return () => {
      active = false;
    };
  }, [user.uid]);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <ScreenHeader title={t('reminder.title')} />
      <Appear>
        <ReminderCard suggested={suggestedReminder(nights)} bedtime={typicalBedtime(nights)} />
      </Appear>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.xl },
});
