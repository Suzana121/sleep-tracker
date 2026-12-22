
import { formatDuration, formatTime, sleepDuration } from '../utils/sleepMath';
import { formatNightDate } from '../utils/dates';
import { tagLabel } from '../data/tags';
import { qualityFace, qualityLabel } from '../data/quality';
import { t } from '../i18n';
import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';
import SleepStages from './SleepStages';

export default function SleepCard({ night, onLongPress }) {
  const duration = sleepDuration(night.bedMin, night.wakeMin);
  const isShort = duration < 6 * 60;

  return (
    <Pressable style={styles.card} onLongPress={onLongPress}>
      <View style={styles.top}>
        <Text style={styles.date}>{formatNightDate(night.date)}</Text>
        <Text style={styles.quality}>{qualityFace(night.quality)} {qualityLabel(night.quality)}</Text>
      </View>

      <Text style={[styles.duration, isShort && styles.short]}>
        {formatDuration(duration)} <Text style={styles.unit}>{t('common.hours')}</Text>
      </Text>
      <Text style={styles.times}>
        {t('history.times', { bed: formatTime(night.bedMin), wake: formatTime(night.wakeMin) })}
      </Text>
      <SleepStages minutes={duration} compact />

      {night.tags.length > 0 ? (
        <View style={styles.tags}>
          {night.tags.map((id) => (
            <Text key={id} style={styles.tag}>
              {tagLabel(id)}
            </Text>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1f1a3d', borderRadius: 16, padding: 16, gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { color: '#efeaff', fontSize: 15, fontWeight: '700' },
  quality: { color: '#ffe9b8', fontSize: 14 },
  duration: { color: '#b9a8ff', fontSize: 26, fontWeight: '800' },
  short: { color: '#ff7a59' },
  unit: { fontSize: 14, color: '#b3aad6', fontWeight: '500' },
  times: { color: '#b3aad6', fontSize: 14 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tag: {
    color: '#14112a',
    backgroundColor: '#b9a8ff',
    fontSize: 12,
    fontWeight: '700',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
});