import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Text from './AppText';
import PressableScale from './PressableScale';
import { durations, easeOut, transition } from '../motion';
import { formatDuration } from '../utils/sleepMath';
import { dayOfWeek } from '../utils/dateMath';
import { formatNightDate } from '../utils/dates';
import { SHORT_NIGHT_MIN } from '../utils/stats';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// One bar. It grows from the bottom, a little after the bar before it.
// The box around it has the full height from the start, so nothing else in the chart moves
function Bar({ height, index, style }) {
  const grown = useSharedValue(0);
  useEffect(() => {
    grown.set(withDelay(index * 50, withTiming(height, { duration: durations.grow, easing: easeOut })));
  }, [grown, height, index]);
  const animated = useAnimatedStyle(() => ({ height: grown.value }));

  return (
    <View style={{ height, justifyContent: 'flex-end' }}>
      <Animated.View style={[styles.bar, transition('backgroundColor'), style, animated]} />
    </View>
  );
}

const CHART_HEIGHT = 120;
// Bars are scaled against at least 10 hours, so one 6-hour week doesn't look "full"
const MIN_SCALE = 10 * 60;

// A bar chart of the last 7 days, built from plain Views (no chart library needed).
// `days` comes from lastSevenDays(): oldest first. In Hebrew the row is mirrored,
// so time still reads in the direction of the language.
// Tapping a day calls onPressDay(day); the selected day is highlighted.
export default function WeekChart({ days, selectedDate, onPressDay }) {
  const scale = Math.max(MIN_SCALE, ...days.map((d) => d.minutes ?? 0));
  const lastIndex = days.length - 1;

  return (
    <View style={styles.card}>
      <View style={styles.bars}>
        {days.map((day, index) => {
          const isShort = day.minutes !== null && day.minutes < SHORT_NIGHT_MIN;
          const height = day.minutes ? (day.minutes / scale) * CHART_HEIGHT : 4;
          const selected = day.date === selectedDate;
          return (
            <PressableScale
              key={day.date}
              style={styles.column}
              onPress={() => onPressDay(day)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${formatNightDate(day.date)}, ${
                day.minutes === null ? t('dashboard.notLogged') : formatDuration(day.minutes)
              }`}
            >
              {day.minutes ? (
                <Text style={[styles.value, selected && styles.valueSelected]}>{formatDuration(day.minutes)}</Text>
              ) : (
                <Text style={styles.add}>+</Text> // יום ריק: לחיצה פותחת את הרישום שלו
              )}
              <Bar
                height={height}
                index={index}
                style={[
                  day.minutes === null && styles.empty,
                  isShort && styles.short,
                  selected && styles.barSelected,
                ]}
              />
              <Text style={[styles.day, index === lastIndex && styles.today, selected && styles.daySelected]}>
                {t('daysShort')[dayOfWeek(day.date)]}
              </Text>
            </PressableScale>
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
  card: { gap: 10 }, // the dashboard puts it inside a glass card
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: spacing.xs },
  value: { color: colors.textMuted, fontSize: 10 },
  valueSelected: { color: colors.text, fontWeight: '700' },
  add: { color: colors.placeholder, fontSize: fontSizes.lead, fontWeight: '300' },
  // The selected night glows white, like the active day on the Apple Health charts
  barSelected: {
    backgroundColor: colors.white,
    shadowColor: colors.primary,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  daySelected: { color: colors.text, fontWeight: '600' },
  bar: { width: 12, borderRadius: radius.pill, backgroundColor: colors.primary },
  empty: { backgroundColor: colors.cardRaised },
  short: { backgroundColor: colors.warning },
  day: { color: colors.textFaint, fontSize: fontSizes.caption },
  today: { color: colors.text, fontWeight: '500' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: colors.textFaint, fontSize: fontSizes.caption },
});
