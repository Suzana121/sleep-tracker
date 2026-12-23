import { StyleSheet, Text } from 'react-native';
import { fontFor } from '../fonts';

// React Native aligns text to the physical left by default, even in RTL.
// textAlign: 'left' means "start": left in English, right in Hebrew.
// It also turns fontWeight into the matching font file, because a custom font
// ignores fontWeight on Android.
// Use this instead of Text everywhere, so every screen gets the right alignment and font.
export default function AppText({ style, ...props }) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return <Text style={[{ textAlign: 'left' }, rest, { fontFamily: fontFor(fontWeight) }]} {...props} />;
}
