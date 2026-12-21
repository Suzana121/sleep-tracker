import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import { formatDuration } from '../utils/sleepMath';
import { dayOfWeek } from '../utils/dateMath';
import { SHORT_NIGHT_MIN } from '../utils/stats';
import { t } from '../i18n';

const CHART_HEIGHT = 120;
// Bars are scaled against at least 10 hours, so one 6-hour week doesn't look "full"
const MIN_SCALE = 10 * 60;

// A bar chart of the last 7 days, built from plain Views (no chart library needed).
// `days` comes from lastSevenDays(): oldest first. In Hebrew the row is mirrored,
// so time still reads in the direction of the language.
export default function WeekChart({ days }) {
  const scale = Math.max(MIN_SCALE, ...days.map((d) => d.minutes ?? 0));
  const lastIndex = days.length - 1;

  return (
    <View style={styles.card}>
      <View style={styles.bars}>
        {days.map((day, index) => {
          const isShort = day.minutes !== null && day.minutes < SHORT_NIGHT_MIN;
          const height = day.minutes ? (day.minutes / scale) * CHART_HEIGHT : 4;
          return (
            <View key={day.date} style={styles.column}>
              {day.minutes ? (
                <Text style={styles.value}>{formatDuration(day.minutes)}</Text>
              ) : null}
              <View
                style={[
                  styles.bar,
                  { height },
                  day.minutes === null && styles.empty,
                  isShort && styles.short,
                ]}
              />
              <Text style={[styles.day, index === lastIndex && styles.today]}>
                {t('daysShort')[dayOfWeek(day.date)]}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <View style={[styles.dot, styles.short]} />
        <Text style={styles.legendText}>{t('dashboard.under6')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1f1a3d', borderRadius: 16, padding: 14, gap: 10 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  value: { color: '#b3aad6', fontSize: 10 },
  bar: { width: '100%', maxWidth: 28, borderRadius: 6, backgroundColor: '#b9a8ff' },
  empty: { backgroundColor: '#352d63' },
  short: { backgroundColor: '#ff7a59' },
  day: { color: '#8f86b8', fontSize: 12 },
  today: { color: '#ffe9b8', fontWeight: '700' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: '#8f86b8', fontSize: 12 },
});
