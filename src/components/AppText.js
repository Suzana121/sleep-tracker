import { Text } from 'react-native';

// React Native aligns text to the physical left by default, even in RTL.
// textAlign: 'left' means "start": left in English, right in Hebrew.
// Use this instead of Text everywhere, so every screen gets the right alignment.
export default function AppText({ style, ...props }) {
  return <Text style={[{ textAlign: 'left' }, style]} {...props} />;
}
