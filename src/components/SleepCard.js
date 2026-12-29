
import { formatDuration, formatTime, sleepDuration } from '../utils/sleepMath';
import { formatNightDate } from '../utils/dates';
import { tagLabel } from '../data/tags';
import { qualityPercent } from '../utils/quality';
import { t } from '../i18n';
import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import PressableScale from './PressableScale';
import QualityBattery from './QualityBattery';
import SleepStages from './SleepStages';
import { colors, fontSizes, spacing, radius } from '../theme';

export default function SleepCard({ night, onPress, onLongPress }) {
  const duration = sleepDuration(night.bedMin, night.wakeMin);
  const isShort = duration < 6 * 60;

  return (
    <PressableScale style={styles.card} onPress={onPress} onLongPress={onLongPress} accessibilityRole="button">
      <View style={styles.top}>
        <Text style={styles.date}>{formatNightDate(night.date)}</Text>
        <View style={styles.rating}>
          <QualityBattery value={night.quality} />
          <Text style={styles.quality}>{qualityPercent(night.quality)}%</Text>
        </View>
      </View>

      <Text style={[styles.duration, isShort && styles.short]}>
        {formatDuration(duration)} <Text style={styles.unit}>{t('common.hoursInBed')}</Text>
      </Text>
      <Text style={styles.times}>
        {t('history.times', { bed: formatTime(night.bedMin), wake: formatTime(night.wakeMin) })}
      </Text>
      {night.stages ? <SleepStages stages={night.stages} compact /> : null}

      {night.tags.length > 0 ? (
        <View style={styles.tags}>
          {night.tags.map((id) => (
            <Text key={id} style={styles.tag}>
              {tagLabel(id)}
            </Text>
          ))}
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.card, padding: spacing.lg, gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  date: { color: colors.text, fontSize: fontSizes.bodyLarge, fontWeight: '700' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  quality: { color: colors.highlight, fontSize: fontSizes.body, flexShrink: 1 },
  duration: { color: colors.primary, fontSize: 26, fontWeight: '300' },
  short: { color: colors.warning },
  unit: { fontSize: fontSizes.body, color: colors.textMuted, fontWeight: '500' },
  times: { color: colors.textMuted, fontSize: fontSizes.body },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.xs },
  tag: {
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: '700',
    paddingVertical: spacing.xs,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
});