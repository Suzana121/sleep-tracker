import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';


import { TAGS, tagLabel } from '../data/tags';

export default function TagChips({ selected, onToggle }) {
  return (
    <View style={styles.wrap}>
      {TAGS.map((tag) => {
        const isOn = selected.includes(tag.id);
        return (
          <Pressable
            key={tag.id}
            onPress={() => onToggle(tag.id)}
            style={[styles.chip, isOn && styles.chipOn]}
          >
            <Text style={[styles.text, isOn && styles.textOn]}>{tagLabel(tag.id)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#352d63',
    backgroundColor: '#1f1a3d',
  },
  chipOn: { backgroundColor: '#b9a8ff', borderColor: '#b9a8ff' },
  text: { color: '#b3aad6', fontSize: 14 },
  textOn: { color: '#14112a', fontWeight: '700' },
});