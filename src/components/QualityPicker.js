import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Text from './AppText';
import PressableScale from './PressableScale';
import { transition } from '../motion';
import { QUALITY_LEVELS, qualityColor, qualityLabel } from '../data/quality';
import { colors, fontSizes, radius, spacing } from '../theme';

// How rested you woke up, as a battery lying on its side: tap a cell to charge it up to there.
// It fills from the start of the line, so from the right in Hebrew
export default function QualityPicker({ value, onChange }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.battery}>
        <View style={styles.shell} accessibilityRole="radiogroup">
          {QUALITY_LEVELS.map((level) => (
            <PressableScale
              key={level}
              to={0.94}
              style={styles.button}
              onPress={() => onChange(level)}
              accessibilityRole="radio"
              accessibilityLabel={qualityLabel(level)}
              accessibilityState={{ checked: level === value }}
            >
              <Animated.View
                style={[styles.cell, transition('backgroundColor'), level <= value && { backgroundColor: qualityColor(value) }]}
              />
            </PressableScale>
          ))}
        </View>
        <View style={styles.cap} />
      </View>
      <Text style={styles.label}>{qualityLabel(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  shell: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    padding: 6,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  button: { flex: 1 },
  cell: { height: 48, borderRadius: 17, backgroundColor: colors.cardRaised },
  cap: { width: 5, height: 22, borderRadius: 3, backgroundColor: colors.border },
  label: { color: colors.highlight, fontSize: fontSizes.bodyLarge, fontWeight: '600', textAlign: 'center' },
});
