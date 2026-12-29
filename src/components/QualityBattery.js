import { StyleSheet, View } from 'react-native';
import { qualityColor } from '../data/quality';
import { cellFills, qualityPercent } from '../utils/quality';
import { t } from '../i18n';
import { colors } from '../theme';

const CELLS = 5;

// A small battery that shows how rested you woke up. 70% fills three and a half cells.
// There is no number next to it, so screen readers get the percent as its name.
// `large` = where it stands by itself and not next to a line of text
export default function QualityBattery({ value, large = false }) {
  return (
    <View
      style={styles.battery}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${t('dashboard.quality')} ${qualityPercent(value)}%`}
    >
      <View style={styles.shell}>
        {cellFills(value, CELLS).map((fill, i) => (
          <View key={i} style={[styles.cell, large && styles.cellLarge]}>
            <View style={{ width: `${fill * 100}%`, height: '100%', backgroundColor: qualityColor(value) }} />
          </View>
        ))}
      </View>
      <View style={[styles.cap, large && styles.capLarge]} />
    </View>
  );
}

const styles = StyleSheet.create({
  battery: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  shell: { flexDirection: 'row', gap: 1.5, padding: 2, borderWidth: 1, borderColor: colors.textFaint, borderRadius: 5 },
  cell: { width: 6, height: 9, borderRadius: 1.5, backgroundColor: colors.cardRaised, overflow: 'hidden' },
  cellLarge: { width: 9, height: 16, borderRadius: 2.5 },
  cap: { width: 2, height: 6, borderRadius: 1, backgroundColor: colors.textFaint },
  capLarge: { height: 9 },
});
