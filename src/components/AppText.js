import { StyleSheet, Text } from 'react-native';
import { isDemo } from '../demo';
import { fontFor } from '../fonts';
import { isRTL } from '../i18n';

// React Native aligns text to the physical left by default, even in RTL.
// textAlign: 'left' means "start": left in English, right in Hebrew.
// (In a browser 'left' is always the left side, so there the side is picked here.)
// It also turns fontWeight into the matching font file, because a custom font
// ignores fontWeight on Android.
// Use this instead of Text everywhere, so every screen gets the right alignment and font.
export default function AppText({ style, ...props }) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  const start = isDemo && isRTL() ? 'right' : 'left';
  return <Text style={[{ textAlign: start }, rest, { fontFamily: fontFor(fontWeight) }]} {...props} />;
}
