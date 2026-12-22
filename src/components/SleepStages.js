import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import { formatDuration, sleepStages } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

const STAGES = [
  { key: 'deep', color: colors.deepSleep },
  { key: 'rem', color: colors.primary },
  { key: 'light', color: colors.highlight },
];

// פס אחד מחולק לשינה עמוקה, REM וקלה, ומתחתיו כמה זמן כל אחת.
// compact: גרסה קטנה לכרטיס בהיסטוריה, בלי הכותרת וההסבר
export default function SleepStages({ minutes, compact = false }) {
  const stages = sleepStages(minutes);
  if (minutes <= 0) return null;

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      {compact ? null : <Text style={styles.title}>{t('stages.title')}</Text>}
      <View style={[styles.bar, compact && styles.barCompact]}>
        {STAGES.map(({ key, color }) =>
          stages[key] > 0 ? <View key={key} style={{ flex: stages[key], backgroundColor: color }} /> : null
        )}
      </View>
      <View style={styles.legend}>
        {STAGES.map(({ key, color }) => (
          <View key={key} style={styles.item}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.label}>
              {t(`stages.${key}`)} <Text style={styles.value}>{formatDuration(stages[key])}</Text>
            </Text>
          </View>
        ))}
      </View>
      {compact ? null : <Text style={styles.note}>{t('stages.estimate')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.card, borderRadius: radius.card, padding: 14, gap: 10 },
  wrapCompact: { backgroundColor: 'transparent', padding: 0, gap: 6, marginTop: spacing.xs },
  title: { color: colors.textMuted, fontSize: fontSizes.small },
  bar: { flexDirection: 'row', height: 12, borderRadius: radius.small, overflow: 'hidden', gap: 2 },
  barCompact: { height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { color: colors.textMuted, fontSize: fontSizes.small },
  value: { color: colors.text, fontWeight: '700', fontVariant: ['tabular-nums'] },
  note: { color: colors.textFaint, fontSize: fontSizes.caption },
});
