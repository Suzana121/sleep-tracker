import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

// The night sky behind every screen: near black, with three soft colored glows.
// Drawn in the root layout, and again in every stack screen (see GlassScreen)
// (A radial gradient isn't a style in React Native, so it's an SVG that fills the screen.)
function Glow({ id, color, cx, cy, r, opacity }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx={cx} cy={cy} rx={r} ry={r} fx={cx} fy={cy} gradientUnits="objectBoundingBox">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="1" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </>
  );
}

export default function GlassBackground() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Glow id="violet" color={colors.glowViolet} cx="0.78" cy="0.08" r="0.62" opacity="0.5" />
        <Glow id="blue" color={colors.glowBlue} cx="0.05" cy="0.6" r="0.55" opacity="0.28" />
        <Glow id="pink" color={colors.glowPink} cx="0.95" cy="1" r="0.5" opacity="0.22" />
      </Svg>
    </View>
  );
}
