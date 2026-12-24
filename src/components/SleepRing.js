import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Text from './AppText';
import { formatDuration } from '../utils/sleepMath';
import { t } from '../i18n';
import { durations, easeOut } from '../motion';
import { colors } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const GOAL_MINUTES = 8 * 60;

// How full the ring is: 7:20 of 8 hours -> 92. Never more than 100
export function goalPercent(minutes) {
  return Math.min(100, Math.round((minutes / GOAL_MINUTES) * 100));
}

// A ring that fills toward the 8-hour goal, with the hours in the middle.
// The stroke starts at the top and goes clockwise, violet to pink.
export default function SleepRing({ minutes, size = 150, stroke = 12 }) {
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const percent = goalPercent(minutes);
  const short = minutes < 6 * 60;

  // Fills up from empty at first, and later moves from the last night to the picked one.
  // One dash as long as the whole circle, pushed back by the part that isn't full
  const filled = useSharedValue(0);
  useEffect(() => {
    filled.set(withTiming(percent / 100, { duration: durations.grow, easing: easeOut }));
  }, [filled, percent]);
  const ring = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - filled.value) }));

  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('dashboard.ringLabel', { duration: formatDuration(minutes), percent })}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="ringStroke" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={short ? colors.warning : colors.ringStart} />
            <Stop offset="1" stopColor={colors.ringEnd} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.cardRaised} strokeWidth={stroke} />
        {percent > 0 ? (
          <AnimatedCircle
            animatedProps={ring}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="url(#ringStroke)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${length} ${length}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      <Text style={{ color: colors.text, fontSize: 40, fontWeight: '200', letterSpacing: -1, fontVariant: ['tabular-nums'] }}>
        {formatDuration(minutes)}
      </Text>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: -2 }}>{t('dashboard.hoursLong')}</Text>
    </View>
  );
}
