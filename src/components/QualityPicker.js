import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';
import { t } from '../i18n';

// מ"גמורה מעייפות" (1) עד "ערנית לגמרי" (5). במסד הנתונים נשמר רק המספר
const QUALITY_FACES = { 1: '😫', 2: '🥱', 3: '😐', 4: '🙂', 5: '😄' };
const LEVELS = [1, 2, 3, 4, 5];

export default function QualityPicker({ value, onChange }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {LEVELS.map((level) => {
          const on = level === value;
          return (
            <Pressable
              key={level}
              onPress={() => onChange(level)}
              accessibilityRole="radio"
              accessibilityLabel={t(`quality.${level}`)}
              accessibilityState={{ selected: on }}
              style={[styles.face, on && styles.faceOn]}
            >
              <Text style={[styles.emoji, !on && styles.emojiOff]}>{QUALITY_FACES[level]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.label}>{t(`quality.${value}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  face: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1f1a3d',
    borderWidth: 1,
    borderColor: '#352d63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceOn: { backgroundColor: '#ffe9b8', borderColor: '#ffe9b8', transform: [{ scale: 1.08 }] },
  emoji: { fontSize: 26, textAlign: 'center' },
  emojiOff: { opacity: 0.55 }, // הפרצופים שלא נבחרו קצת דהויים, כדי שהנבחר יבלוט
  label: { color: '#ffe9b8', fontSize: 15, fontWeight: '600' },
});
