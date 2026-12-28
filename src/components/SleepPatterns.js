import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import Appear from './Appear';
import GlassCard from './GlassCard';
import { useGoal } from '../context/GoalContext';
import { formatDifference } from '../utils/changeText';
import { todayString } from '../utils/dates';
import { formatGoal } from '../utils/goal';
import { formatDuration } from '../utils/sleepMath';
import { idealSleep, weekVsGoal } from '../utils/sleepPatterns';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

function PatternCard({ icon, title, value, details }) {
  return (
    <GlassCard style={styles.card}>
      <View style={styles.top}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={styles.title}>{title}</Text>
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {details.map((line) => (
        <Text key={line} style={styles.detail}>{line}</Text>
      ))}
    </GlassCard>
  );
}

// No warning color when the average is below the goal: it's information, not a grade
function weekCard(result, goal) {
  if (!result.ready) return { details: [t('patterns.noWeek')] };
  let key = 'patterns.nearGoal';
  if (!result.isClose) key = result.diff < 0 ? 'patterns.belowGoal' : 'patterns.aboveGoal';
  return {
    value: `${formatDuration(result.minutes)} ${t('common.hoursInBed')}`,
    details: [
      t(key, { duration: formatDifference(Math.abs(result.diff)), goal: formatGoal(goal) }),
      t('patterns.weekNote', { count: result.nights }),
    ],
  };
}

function idealCard(result) {
  if (!result.ready) return { details: [t('patterns.needGood', { count: result.need })] };
  const details = [t('patterns.idealNote', { count: result.nights })];
  if (result.othersMinutes !== null) {
    details.push(t('patterns.others', { duration: formatDuration(result.othersMinutes) }));
  }
  return { value: `${formatDuration(result.minutes)} ${t('common.hoursInBed')}`, details };
}

// Two cards on the Insights screen, under RegularityCard: the week's average next to the goal, and the ideal length
export default function SleepPatterns({ nights }) {
  const { goal } = useGoal();
  const cards = useMemo(() => {
    const today = todayString();
    return [
      { key: 'week', icon: 'flag-outline', ...weekCard(weekVsGoal(nights, today, goal), goal) },
      { key: 'ideal', icon: 'sparkles-outline', ...idealCard(idealSleep(nights)) },
    ];
  }, [nights, goal]);

  return cards.map(({ key, ...card }, i) => (
    <Appear key={key} index={i + 2}>
      <PatternCard title={t(`patterns.${key}`)} {...card} />
    </Appear>
  ));
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { color: colors.primary, fontSize: fontSizes.body, fontWeight: '500' },
  value: { color: colors.text, fontSize: fontSizes.value, fontWeight: '500' },
  detail: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19 },
});
