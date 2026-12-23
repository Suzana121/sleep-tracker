import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import GlassCard from './GlassCard';
import { formatDuration, sleepStages } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

const STAGES = [
  { key: 'deep', color: colors.deepSleep },
  { key: 'rem', color: colors.primary },
  { key: 'light', color: colors.lightSleep },
];

// פס אחד מחולק לשינה עמוקה, REM וקלה, ומתחתיו כמה זמן כל אחת.
// compact: גרסה קטנה לכרטיס בהיסטוריה, בלי הכותרת וההסבר
// measured: { deep, rem, light } from a watch. Without it the stages are estimated from the length
export default function SleepStages({ minutes, measured = null, compact = false }) {
  const stages = measured ?? sleepStages(minutes);
  if (minutes <= 0) return null;
  const Wrapper = compact ? View : GlassCard; // on the dashboard it's its own glass card

  return (
    <Wrapper style={compact ? styles.wrapCompact : styles.wrap}>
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
      {compact ? null : <Text style={styles.note}>{t(measured ? 'stages.measured' : 'stages.estimate')}</Text>}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  wrapCompact: { gap: 6, marginTop: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  bar: { flexDirection: 'row', height: 10, borderRadius: radius.pill, overflow: 'hidden', gap: 3 },
  barCompact: { height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { color: colors.textMuted, fontSize: fontSizes.small },
  value: { color: colors.text, fontWeight: '700', fontVariant: ['tabular-nums'] },
  note: { color: colors.textFaint, fontSize: fontSizes.caption },
});
