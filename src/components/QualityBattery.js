import { StyleSheet, View } from 'react-native';
import { QUALITY_LEVELS, qualityColor, qualityLevel } from '../data/quality';
import { colors } from '../theme';

// A small battery that shows how rested you woke up, next to the word for it.
// Only a picture: the word says the same thing, so screen readers skip it
export default function QualityBattery({ value }) {
  const level = qualityLevel(value);
  return (
    <View style={styles.battery} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.shell}>
        {QUALITY_LEVELS.map((step) => (
          <View key={step} style={[styles.cell, step <= level && { backgroundColor: qualityColor(level) }]} />
        ))}
      </View>
      <View style={styles.cap} />
    </View>
  );
}

const styles = StyleSheet.create({
  battery: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  shell: { flexDirection: 'row', gap: 1.5, padding: 2, borderWidth: 1, borderColor: colors.textFaint, borderRadius: 5 },
  cell: { width: 4, height: 9, borderRadius: 1.5, backgroundColor: colors.cardRaised },
  cap: { width: 2, height: 6, borderRadius: 1, backgroundColor: colors.textFaint },
});
