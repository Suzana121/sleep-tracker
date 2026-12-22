import { StyleSheet, Text } from 'react-native';
import { fonts } from '../theme';

// Heebo for a fontWeight: '700' -> 'Heebo_700Bold'. Weights without a file use the closest one.
export function fontFor(weight = '400') {
  const w = Number(weight === 'bold' ? 700 : weight === 'normal' ? 400 : weight) || 400;
  const closest = Object.keys(fonts).reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  return fonts[closest];
}

// React Native aligns text to the physical left by default, even in RTL.
// textAlign: 'left' means "start": left in English, right in Hebrew.
// It also turns fontWeight into the matching Heebo font, because a custom font
// ignores fontWeight on Android.
// Use this instead of Text everywhere, so every screen gets the right alignment and font.
export default function AppText({ style, ...props }) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return <Text style={[{ textAlign: 'left' }, rest, { fontFamily: fontFor(fontWeight) }]} {...props} />;
}
