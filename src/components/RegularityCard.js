import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import { formatTime } from '../utils/sleepMath';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// 'Bedtime   around 23:30, give or take 40 min'
function TimeRow({ label, time }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {t(time.deviation === 0 ? 'regularity.exact' : 'regularity.around', {
          time: formatTime(time.average),
          m: time.deviation,
        })}
      </Text>
    </View>
  );
}

// How steady bedtime and wake time are. No score and no warning colors:
// it describes the last two weeks, it doesn't grade them
export default function RegularityCard({ regularity }) {
  if (!regularity.ready) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{t('regularity.title')}</Text>
        <Text style={styles.text}>{t('regularity.need', { count: regularity.need })}</Text>
      </View>
    );
  }

  const { level, bed, wake, count } = regularity;
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('regularity.title')}</Text>
      <Text style={styles.level}>{t(`regularity.${level}`)}</Text>
      <TimeRow label={t('dashboard.bedTime')} time={bed} />
      <TimeRow label={t('dashboard.wakeTime')} time={wake} />
      {level === 'steady' ? null : <Text style={styles.text}>{t('regularity.tip')}</Text>}
      <Text style={styles.note}>{t('regularity.note', { count })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.card, padding: spacing.lg, gap: spacing.sm },
  title: { color: colors.primary, fontSize: fontSizes.body, fontWeight: '500' },
  level: { color: colors.text, fontSize: fontSizes.value, fontWeight: '500' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.md },
  label: { color: colors.textMuted, fontSize: fontSizes.body },
  value: { color: colors.text, fontSize: fontSizes.body, fontVariant: ['tabular-nums'] },
  text: { color: colors.textMuted, fontSize: fontSizes.body, lineHeight: 20 },
  note: { color: colors.textFaint, fontSize: fontSizes.caption },
});
