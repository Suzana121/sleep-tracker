import { StyleSheet, View } from 'react-native';
import Text from './AppText';

// הקומפוננטה מקבלת אובייקט props, ואנחנו "מפרקים" אותו ישר בסוגריים (destructuring)
// ל-unit ול-accent יש ערכי ברירת מחדל, למקרה שההורה לא מעביר אותם
export default function StatTile({ label, value, unit = '', accent = '#b9a8ff',hint = '' }) {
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
    backgroundColor: '#1f1a3d',
    borderRadius: 16,            // פינות מעוגלות, בלי px: יחידות של המכשיר
    padding: 14,
  },
  label: { color: '#b3aad6', fontSize: 13, marginBottom: 6 },
  value: { fontSize: 28, fontWeight: '800' },
  unit: { fontSize: 14, fontWeight: '500', color: '#b3aad6' },
  hint: { color: '#7be0b5', fontSize: 12, marginTop: 4 },
});