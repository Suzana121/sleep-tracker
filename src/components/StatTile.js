import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import GlassCard from './GlassCard';
import { colors, fontSizes, spacing } from '../theme';

// A small glass tile: a label on top and a bold number under it, both centered,
// or a picture (the children) instead of the number.
// הקומפוננטה מקבלת אובייקט props, ואנחנו "מפרקים" אותו ישר בסוגריים (destructuring)
// ל-unit ול-accent יש ערכי ברירת מחדל, למקרה שההורה לא מעביר אותם
export default function StatTile({ label, value, unit = '', accent = colors.text, hint = '', children }) {
  return (
    <GlassCard style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      {/* מערך סגנונות: הבסיס, ועוד צבע שמגיע מה-props */}
      {children ? <View style={styles.picture}>{children}</View> : (
        <Text style={[styles.value, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>
          {value}
          {unit ? <Text style={styles.unit}> {unit}</Text> : null}
        </Text>
      )}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, padding: spacing.md, gap: spacing.xs }, // flex: 1 = חלק שווה מהשורה
  label: { color: colors.textMuted, fontSize: fontSizes.caption, textAlign: 'center' },
  value: { fontSize: 22, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
  picture: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  unit: { fontSize: fontSizes.caption, color: colors.textMuted },
  hint: { color: colors.success, fontSize: fontSizes.caption, textAlign: 'center' },
});
