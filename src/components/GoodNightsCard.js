import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import InsightCard from './InsightCard';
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
  const soFar = t('insights.goodSoFar', { good: count, total });
  return (
    <InsightCard
      icon="star-outline"
      color={colors.sun}
      title={t('insights.goodTitle')}
      text={ready ? soFar : `${soFar} ${t('insights.needGood', { count: need })}`}
    >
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
      ) : null}
    </InsightCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  column: { flex: 1, alignItems: 'center' },
  value: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '500', fontVariant: ['tabular-nums'], marginTop: spacing.xs },
  label: { color: colors.textMuted, fontSize: fontSizes.caption, textAlign: 'center' },
});
