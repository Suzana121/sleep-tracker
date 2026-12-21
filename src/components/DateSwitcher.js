import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { addDays, dayOfWeek } from '../utils/dateMath';
import { formatNightDate } from '../utils/dates';
import { isRTL, t } from '../i18n';

// "‹ Sunday, 21.12 ›": moves one night back or forward, and a tap on the date opens the calendar.
// A night belongs to the day you woke up, so "Sunday" is the night between Saturday and Sunday.
export default function DateSwitcher({ date, maxDate, onChange, onOpenCalendar }) {
  const canGoForward = date < maxDate;
  const days = t('days');

  // In Hebrew "back" is on the right, so the arrows swap sides with the layout
  const backIcon = isRTL ? 'chevron-forward' : 'chevron-back';
  const forwardIcon = isRTL ? 'chevron-back' : 'chevron-forward';

  return (
    <View style={styles.row}>
      <Pressable
        style={styles.arrow}
        onPress={() => onChange(addDays(date, -1))}
        accessibilityLabel={t('log.previousNight')}
        hitSlop={8}
      >
        <Ionicons name={backIcon} size={22} color="#efeaff" />
      </Pressable>

      <Pressable style={styles.middle} onPress={onOpenCalendar} accessibilityLabel={t('log.pickDate')}>
        <Text style={styles.date}>
          {date === maxDate ? t('log.lastNight') : formatNightDate(date)}
        </Text>
        <Text style={styles.between}>
          {t('log.nightBetween', {
            from: days[dayOfWeek(addDays(date, -1))],
            to: days[dayOfWeek(date)],
          })}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.arrow, !canGoForward && styles.hidden]}
        onPress={() => onChange(addDays(date, 1))}
        disabled={!canGoForward}
        accessibilityLabel={t('log.nextNight')}
        hitSlop={8}
      >
        <Ionicons name={forwardIcon} size={22} color="#efeaff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f1a3d',
    borderRadius: 16,
    padding: 8,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2a2350',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { opacity: 0 },
  middle: { flex: 1, alignItems: 'center', gap: 2 },
  date: { color: '#efeaff', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  between: { color: '#b3aad6', fontSize: 13, textAlign: 'center' },
});
