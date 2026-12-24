import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { durations } from '../motion';
import { colors } from '../theme';

// A crescent moon in a glass bubble with a soft glow around it.
// size is the whole thing; the welcome screen uses it big, login and sign-up small.
export default function MoonOrb({ size = 220 }) {
  const bubble = size * 0.73;
  const moon = size * 0.44;

  // One slow breath, in and out, for as long as the moon is on the screen.
  // With "Reduce Motion" on, withRepeat doesn't run and the moon stays still
  const breath = useSharedValue(0);
  useEffect(() => {
    breath.set(withRepeat(withTiming(1, { duration: durations.breathe, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [breath]);
  const floating = useAnimatedStyle(() => ({ transform: [{ translateY: size * 0.02 * (1 - 2 * breath.value) }] }));
  const glowing = useAnimatedStyle(() => ({ opacity: 1 - 0.35 * breath.value }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessible={false}>
      {/* The glow behind the bubble */}
      <Animated.View style={[{ position: 'absolute' }, glowing]}>
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="0.35" />
              <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#moonGlow)" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[{
          width: bubble,
          height: bubble,
          borderRadius: bubble / 2,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }, floating]}
      >
        <Svg width={moon} height={moon} viewBox="0 0 96 96">
          <Defs>
            <LinearGradient id="moonFill" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.white} />
              <Stop offset="1" stopColor={colors.primary} />
            </LinearGradient>
          </Defs>
          <Path d="M58 10 A38 38 0 1 0 88 62 A31 31 0 1 1 58 10 Z" fill="url(#moonFill)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
