import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

// The cards sink into the dark behind the tab bar, like in Spotify: see-through at the top,
// almost black from the middle of the bar down to the edge of the screen, under the phone's own buttons too
export default function TabBarFade({ style }) {
  return (
    <View style={[styles.fade, style]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="tabBarFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.fade} stopOpacity="0" />
            <Stop offset="0.25" stopColor={colors.fade} stopOpacity="0.5" />
            <Stop offset="0.55" stopColor={colors.fade} stopOpacity="0.88" />
            <Stop offset="1" stopColor={colors.fade} stopOpacity="0.98" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#tabBarFade)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute' },
});
