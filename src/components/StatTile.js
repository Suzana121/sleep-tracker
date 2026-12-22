import { StyleSheet, View } from 'react-native';
import Text from './AppText';
import { colors, fontSizes, spacing, radius } from '../theme';

// הקומפוננטה מקבלת אובייקט props, ואנחנו "מפרקים" אותו ישר בסוגריים (destructuring)
// ל-unit ול-accent יש ערכי ברירת מחדל, למקרה שההורה לא מעביר אותם
export default function StatTile({ label, value, unit = '', accent = colors.primary,hint = '' }) {
  return (
    <View style={styles.tile}>
      {/* סוגריים מסולסלים = כאן נכנס ערך JavaScript */}
      <Text style={styles.label}>{label}</Text>

      {/* מערך סגנונות: הבסיס, ועוד צבע שמגיע מה-props */}
      
      <Text style={[styles.value, { color: accent }]}>
        {value}
        
        <Text style={styles.unit}> {unit}</Text>
        </Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,                   // חלק שווה מהשורה
    backgroundColor: colors.card,
    borderRadius: radius.card,            // פינות מעוגלות, בלי px: יחידות של המכשיר
    padding: 14,
  },
  label: { color: colors.textMuted, fontSize: fontSizes.small, marginBottom: 6 },
  value: { fontSize: 28, fontWeight: '800' },
  unit: { fontSize: fontSizes.body, fontWeight: '500', color: colors.textMuted },
  hint: { color: colors.success, fontSize: fontSizes.caption, marginTop: spacing.xs },
});