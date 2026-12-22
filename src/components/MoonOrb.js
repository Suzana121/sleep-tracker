import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

// A crescent moon in a glass bubble with a soft glow around it.
// size is the whole thing; the welcome screen uses it big, login and sign-up small.
export default function MoonOrb({ size = 220 }) {
  const bubble = size * 0.73;
  const moon = size * 0.44;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessible={false}>
      {/* The glow behind the bubble */}
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={colors.primary} stopOpacity="0.35" />
            <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#moonGlow)" />
      </Svg>
      <View
        style={{
          width: bubble,
          height: bubble,
          borderRadius: bubble / 2,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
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
      </View>
    </View>
  );
}
