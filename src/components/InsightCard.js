import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import GlassCard from './GlassCard';
import IconCircle from './IconCircle';
import { colors, fontSizes, spacing } from '../theme';

// The one design of every card on Insights: an icon, a title and a line under it.
// `end` = something small at the end of that row, `children` = the details under it
export default function InsightCard({ icon, color = colors.primary, title, text, end, children }) {
  return (
    <GlassCard style={styles.card}>
      <View style={styles.top}>
        <IconCircle icon={icon} color={color} />
        <View style={styles.texts}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.text}>{text}</Text>
        </View>
        {end}
      </View>
      {children}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSizes.bodyLarge, fontWeight: '500' },
  text: { color: colors.textMuted, fontSize: fontSizes.small, lineHeight: 19 },
});
