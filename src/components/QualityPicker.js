import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import Text from './AppText';
import { transition } from '../motion';
import { qualityColor } from '../data/quality';
import { cellFills, moveQuality, qualityAt, qualityPercent } from '../utils/quality';
import { isRTL } from '../i18n';
import { colors, radius, spacing } from '../theme';

const CELLS = 10;

// How rested you woke up, as a battery lying on its side: slide a finger along it, or tap, to charge it.
// It fills from the start of the line, so from the right in Hebrew
export default function QualityPicker({ value, onChange, label }) {
  const [width, setWidth] = useState(0);
  const percent = `${qualityPercent(value)}%`;

  function change(next) {
    if (next !== null && next !== value) onChange(next);
  }
  const follow = (e) => change(qualityAt(e.x, width, isRTL()));

  // Sideways moves the battery. Up or down lets go of it, so the screen scrolls as usual
  const pan = usePanGesture({ runOnJS: true, activeOffsetX: [-6, 6], failOffsetY: [-12, 12], onActivate: follow, onUpdate: follow });
  const tap = useTapGesture({ runOnJS: true, onActivate: follow });
  const gesture = useCompetingGestures(pan, tap);

  return (
    <View style={styles.wrap}>
      <GestureDetector gesture={gesture}>
        <View
          style={styles.battery}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ text: percent }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => change(moveQuality(value, e.nativeEvent.actionName === 'increment' ? 1 : -1))}
        >
          <View style={styles.shell}>
            {cellFills(value, CELLS).map((fill, i) => (
              <Animated.View
                key={i}
                style={[styles.cell, transition('backgroundColor'), fill > 0 && { backgroundColor: qualityColor(value) }]}
              />
            ))}
          </View>
          <View style={styles.cap} />
        </View>
      </GestureDetector>
      <Text style={styles.percent}>{percent}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  battery: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 3 },
  shell: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cell: { flex: 1, height: 36, borderRadius: radius.small, backgroundColor: colors.cardRaised },
  cap: { width: 4, height: 16, borderRadius: 2, backgroundColor: colors.border },
  percent: { color: colors.text, fontSize: 20, fontWeight: '300', fontVariant: ['tabular-nums'], minWidth: 56, textAlign: 'center' },
});
