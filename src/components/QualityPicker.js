import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';
import { QUALITY_LEVELS, qualityFace, qualityLabel } from '../data/quality';
import { colors, fontSizes, spacing } from '../theme';


export default function QualityPicker({ value, onChange }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {QUALITY_LEVELS.map((level) => {
          const on = level === value;
          return (
            <Pressable
              key={level}
              onPress={() => onChange(level)}
              accessibilityRole="radio"
              accessibilityLabel={qualityLabel(level)}
              accessibilityState={{ selected: on }}
              style={[styles.face, on && styles.faceOn]}
            >
              <Text style={[styles.emoji, !on && styles.emojiOff]}>{qualityFace(level)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.label}>{qualityLabel(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: 10 },
  face: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceOn: { backgroundColor: colors.highlight, borderColor: colors.highlight, transform: [{ scale: 1.08 }] },
  emoji: { fontSize: 26, textAlign: 'center' },
  emojiOff: { opacity: 0.55 }, // הפרצופים שלא נבחרו קצת דהויים, כדי שהנבחר יבלוט
  label: { color: colors.highlight, fontSize: fontSizes.bodyLarge, fontWeight: '600' },
});
