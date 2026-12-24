import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import Appear from './Appear';
import GlassCard from './GlassCard';
import { formatDifference } from '../utils/changeText';
import { todayString } from '../utils/dates';
import { formatDuration, formatTime } from '../utils/sleepMath';
import { bedtimeRegularity, idealSleep, sleepDebt } from '../utils/sleepPatterns';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

const LEVEL_COLORS = { regular: colors.success, medium: colors.primary, irregular: colors.warning };

function PatternCard({ icon, title, value, color = colors.text, details }) {
  return (
    <GlassCard style={styles.card}>
      <View style={styles.top}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={styles.title}>{title}</Text>
      </View>
      {value ? <Text style={[styles.value, { color }]}>{value}</Text> : null}
      {details.map((line) => (
        <Text key={line} style={styles.detail}>{line}</Text>
      ))}
    </GlassCard>
  );
}

function regularityCard(result) {
  if (!result.ready) return { details: [t('patterns.needRecent', { count: result.need })] };
  return {
    value: t(`patterns.${result.level}`),
    color: LEVEL_COLORS[result.level],
    details: [
      t('patterns.spread', { duration: formatDifference(result.spread), time: formatTime(result.bedtime) }),
      t('patterns.regularityNote', { count: result.nights }),
    ],
  };
}

function debtCard(result) {
  if (!result.ready) return { details: [t('patterns.noWeek')] };
  return {
    value: result.debt === 0 ? t('patterns.noDebt') : formatDifference(result.debt),
    color: result.debt === 0 ? colors.success : colors.warning,
    details: [t('patterns.debtNote', { count: result.nights })],
  };
}

function idealCard(result) {
  if (!result.ready) return { details: [t('patterns.needGood', { count: result.need })] };
  const details = [t('patterns.idealNote', { count: result.nights })];
  if (result.othersMinutes !== null) {
    details.push(t('patterns.others', { duration: formatDuration(result.othersMinutes) }));
  }
  return { value: `${formatDuration(result.minutes)} ${t('common.hours')}`, details };
}

// "Your sleep" on the Insights screen: how regular the bedtime is, the week's sleep debt, and the ideal length
export default function SleepPatterns({ nights }) {
  const cards = useMemo(() => {
    const today = todayString();
    return [
      { key: 'regularity', icon: 'repeat-outline', ...regularityCard(bedtimeRegularity(nights, today)) },
      { key: 'debt', icon: 'battery-half-outline', ...debtCard(sleepDebt(nights, today)) },
      { key: 'ideal', icon: 'sparkles-outline', ...idealCard(idealSleep(nights)) },
    ];
  }, [nights]);

  return cards.map(({ key, ...card }, i) => (
    <Appear key={key} index={i + 1}>
      <PatternCard title={t(`patterns.${key}`)} {...card} />
    </Appear>
  ));
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { color: colors.highlight, fontSize: fontSizes.bodyLarge, fontWeight: '700' },
  value: { fontSize: 26, fontWeight: '300' },
  detail: { color: colors.textMuted, fontSize: fontSizes.body, lineHeight: 20 },
});
