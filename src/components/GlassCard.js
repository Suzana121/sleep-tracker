import { View } from 'react-native';
import { colors, radius, spacing } from '../theme';

// A see-through card with a thin light outline, floating on GlassBackground.
// The background is already soft, so the card doesn't blur it: that keeps it
// cheap and the same on iOS and Android. (The tab bar does blur, see the tabs layout.)
export default function GlassCard({ style, children, ...props }) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.card,
          padding: spacing.lg,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
