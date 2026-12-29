import { StyleSheet, View } from 'react-native';
import { qualityColor } from '../data/quality';
import { cellFills } from '../utils/quality';
import { colors } from '../theme';

const CELLS = 5;

// A small battery that shows how rested you woke up. 70% fills three and a half cells.
// Only a picture: the percent next to it says the same thing, so screen readers skip it
export default function QualityBattery({ value }) {
  return (
    <View style={styles.battery} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.shell}>
        {cellFills(value, CELLS).map((fill, i) => (
          <View key={i} style={styles.cell}>
            <View style={{ width: `${fill * 100}%`, height: '100%', backgroundColor: qualityColor(value) }} />
          </View>
        ))}
      </View>
      <View style={styles.cap} />
    </View>
  );
}

const styles = StyleSheet.create({
  battery: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  shell: { flexDirection: 'row', gap: 1.5, padding: 2, borderWidth: 1, borderColor: colors.textFaint, borderRadius: 5 },
  cell: { width: 6, height: 9, borderRadius: 1.5, backgroundColor: colors.cardRaised, overflow: 'hidden' },
  cap: { width: 2, height: 6, borderRadius: 1, backgroundColor: colors.textFaint },
});
