import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';

const LEVELS = [1, 2, 3, 4, 5];

export default function QualityPicker({ value, onChange }) {
  return (
    <View style={styles.row}>
      {LEVELS.map((level) => (
        <Pressable
          key={level}
          onPress={() => onChange(level)}
          style={[styles.dot, level <= value && styles.dotOn]}
        >
          <Text style={[styles.num, level <= value && styles.numOn]}>{level}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  dot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1f1a3d',
    borderWidth: 1,
    borderColor: '#352d63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: { backgroundColor: '#ffe9b8', borderColor: '#ffe9b8' },
  num: { color: '#b3aad6', fontSize: 17, fontWeight: '700' },
  numOn: { color: '#14112a' },
});