import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import Appear from './Appear';
import PressableScale from './PressableScale';
import { addDays, dayOfWeek } from '../utils/dateMath';
import { formatNightDate } from '../utils/dates';
import { isRTL, t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// "‹ Sunday, 21.12 ›": moves one night back or forward, and a tap on the date opens the calendar.
// A night belongs to the day you woke up, so "Sunday" is the night between Saturday and Sunday.
export default function DateSwitcher({ date, maxDate, onChange, onOpenCalendar }) {
  const canGoForward = date < maxDate;

  // In Hebrew "back" is on the right, so the arrows swap sides with the layout
  const backIcon = isRTL() ? 'chevron-forward' : 'chevron-back';
  const forwardIcon = isRTL() ? 'chevron-back' : 'chevron-forward';

  return (
    <View style={styles.row}>
      <PressableScale
        style={styles.arrow}
        onPress={() => onChange(addDays(date, -1))}
        accessibilityLabel={t('log.previousNight')}
        hitSlop={8}
      >
        <Ionicons name={backIcon} size={22} color={colors.text} />
      </PressableScale>

      <PressableScale style={styles.middle} onPress={onOpenCalendar} accessibilityLabel={t('log.pickDate')}>
        {/* key: another night fades in */}
        <Appear key={date} style={styles.texts}>
          <Text style={styles.date}>
            {date === maxDate ? t('log.lastNight') : formatNightDate(date)}
          </Text>
          <Text style={styles.between}>
            {t('log.nightBetween', {
              from: t('daysFrom')[dayOfWeek(addDays(date, -1))],
              to: t('daysTo')[dayOfWeek(date)],
            })}
          </Text>
        </Appear>
      </PressableScale>

      <PressableScale
        style={[styles.arrow, !canGoForward && styles.hidden]}
        onPress={() => onChange(addDays(date, 1))}
        disabled={!canGoForward}
        accessibilityLabel={t('log.nextNight')}
        hitSlop={8}
      >
        <Ionicons name={forwardIcon} size={22} color={colors.text} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.sm,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: radius.large,
    backgroundColor: colors.cardRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { opacity: 0 },
  middle: { flex: 1 },
  texts: { alignItems: 'center', gap: 2 },
  date: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700', textAlign: 'center' },
  between: { color: colors.textMuted, fontSize: fontSizes.small, textAlign: 'center' },
});
