import { StyleSheet } from 'react-native';
import Text from './AppText';
import GlassCard from './GlassCard';
import { colors, fontSizes, spacing } from '../theme';

// A small glass tile: a label on top and a thin number under it.
// הקומפוננטה מקבלת אובייקט props, ואנחנו "מפרקים" אותו ישר בסוגריים (destructuring)
// ל-unit ול-accent יש ערכי ברירת מחדל, למקרה שההורה לא מעביר אותם
export default function StatTile({ label, value, unit = '', accent = colors.text, hint = '', children }) {
  return (
    <GlassCard style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      {/* מערך סגנונות: הבסיס, ועוד צבע שמגיע מה-props */}
      <Text style={[styles.value, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      {children}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, padding: spacing.md, gap: spacing.xs }, // flex: 1 = חלק שווה מהשורה
  label: { color: colors.textMuted, fontSize: fontSizes.caption },
  value: { fontSize: 22, fontWeight: '300', fontVariant: ['tabular-nums'] },
  unit: { fontSize: fontSizes.caption, color: colors.textMuted },
  hint: { color: colors.success, fontSize: fontSizes.caption },
});
