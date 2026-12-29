import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import GlassCard from './GlassCard';
import IconCircle from './IconCircle';
import { formatDuration, formatTime } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

const COLUMNS = [
  { key: 'bed', icon: 'moon-outline', color: colors.primary, label: 'dashboard.bedTime', format: formatTime },
  { key: 'wake', icon: 'sunny-outline', color: colors.sun, label: 'dashboard.wakeTime', format: formatTime },
  { key: 'minutes', icon: 'bed-outline', color: colors.tagScreens, label: 'dashboard.timeInBed', format: formatDuration },
];

// When you went to bed, woke up and how long you were in bed on the nights you woke up rested from
export default function GoodNightsCard({ result }) {
  const { ready, good, others, count, total, need } = result;
  return (
    <GlassCard style={styles.card}>
      <View style={styles.top}>
        <IconCircle icon="star-outline" color={colors.sun} />
        <Text style={styles.title}>{t('insights.goodTitle')}</Text>
      </View>
      {ready ? (
        <View style={styles.row}>
          {COLUMNS.map(({ key, icon, color, label, format }) => (
            <View key={key} style={styles.column}>
              <Ionicons name={icon} size={19} color={color} />
              <Text style={styles.value}>{format(good[key])}</Text>
              <Text style={styles.label}>{t(label)}</Text>
              {others ? <Text style={styles.label}>{t('insights.others', { value: format(others[key]) })}</Text> : null}
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.text}>
          {t('insights.goodSoFar', { good: count, total })} {t('insights.needGood', { count: need })}
        </Text>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 14, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, color: colors.text, fontSize: fontSizes.body, fontWeight: '500' },
  row: { flexDirection: 'row', gap: spacing.sm },
  column: { flex: 1, alignItems: 'center' },
  value: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '500', fontVariant: ['tabular-nums'], marginTop: spacing.xs },
  label: { color: colors.textMuted, fontSize: fontSizes.caption, textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19 },
});
