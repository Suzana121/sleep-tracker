import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import PressableScale from './PressableScale';
import { transition } from '../motion';


import { TAGS, tagLabel } from '../data/tags';
import { colors, fontSizes, spacing, radius } from '../theme';

export default function TagChips({ selected, onToggle }) {
  return (
    <View style={styles.wrap}>
      {TAGS.map((tag) => {
        const isOn = selected.includes(tag.id);
        return (
          <PressableScale
            key={tag.id}
            onPress={() => onToggle(tag.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isOn }}
            style={[styles.chip, transition('backgroundColor', 'borderColor'), isOn && styles.chipOn]}
          >
            <Ionicons name={tag.icon} size={16} color={isOn ? colors.onPrimary : tag.color} />
            <Text style={[styles.text, isOn && styles.textOn]}>{tagLabel(tag.id)}</Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { color: colors.textMuted, fontSize: fontSizes.body },
  textOn: { color: colors.onPrimary, fontWeight: '700' },
});