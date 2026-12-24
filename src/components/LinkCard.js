import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import PressableScale from './PressableScale';
import GlassCard from './GlassCard';
import { isRTL } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// A glass card that opens another screen: an icon, a title, a short line under it and an arrow
export default function LinkCard({ icon, title, text, onPress }) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}, ${text}`}>
      <GlassCard style={styles.card}>
        <Ionicons name={icon} size={22} color={colors.primary} />
        <View style={styles.texts}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.text}>{text}</Text>
        </View>
        <Ionicons name={isRTL() ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textMuted} />
      </GlassCard>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500' },
  text: { color: colors.textMuted, fontSize: fontSizes.small },
});
