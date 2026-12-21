import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { monthGrid } from '../utils/dateMath';
import { direction, isRTL, t } from '../i18n';

// A month calendar in a popup. Days after maxDate can't be picked,
// and days that already have a night get a dot.
export default function CalendarModal({ visible, selected, maxDate, loggedDates, onSelect, onClose }) {
  // The month on screen: opens on the month of the selected date
  const [view, setView] = useState(() => monthOf(selected));
  const [lastSelected, setLastSelected] = useState(selected);
  if (selected !== lastSelected) {
    // A different date was picked from outside (the arrows): jump to its month
    setLastSelected(selected);
    setView(monthOf(selected));
  }

  const maxMonth = monthOf(maxDate);
  const canGoForward = view.year * 12 + view.month < maxMonth.year * 12 + maxMonth.month;
  const cells = monthGrid(view.year, view.month);

  function moveMonth(step) {
    setView(({ year, month }) => {
      const total = year * 12 + month + step;
      return { year: Math.floor(total / 12), month: total % 12 };
    });
  }

  const backIcon = isRTL ? 'chevron-forward' : 'chevron-back';
  const forwardIcon = isRTL ? 'chevron-back' : 'chevron-forward';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* The popup is outside the app's main layout, so it needs the text direction again */}
      <Pressable style={[styles.backdrop, { direction }]} onPress={onClose}>
        {/* Taps inside the card should not close it */}
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.header}>
            <Pressable style={styles.arrow} onPress={() => moveMonth(-1)} hitSlop={8}
              accessibilityLabel={t('log.previousMonth')}>
              <Ionicons name={backIcon} size={20} color="#efeaff" />
            </Pressable>
            <Text style={styles.month}>
              {t('months')[view.month]} {view.year}
            </Text>
            <Pressable
              style={[styles.arrow, !canGoForward && styles.hidden]}
              onPress={() => moveMonth(1)}
              disabled={!canGoForward}
              hitSlop={8}
              accessibilityLabel={t('log.nextMonth')}
            >
              <Ionicons name={forwardIcon} size={20} color="#efeaff" />
            </Pressable>
          </View>

          <View style={styles.grid}>
            {t('daysShort').map((name) => (
              <Text key={name} style={styles.weekday}>{name}</Text>
            ))}
            {cells.map((date, i) => {
              if (!date) return <View key={`empty-${i}`} style={styles.cell} />;
              const isFuture = date > maxDate;
              const isSelected = date === selected;
              return (
                <Pressable
                  key={date}
                  style={styles.cell}
                  onPress={() => onSelect(date)}
                  disabled={isFuture}
                >
                  <View style={[styles.circle, isSelected && styles.selected]}>
                    <Text style={[styles.day, isSelected && styles.selectedText, isFuture && styles.future]}>
                      {Number(date.slice(8))}
                    </Text>
                    {loggedDates.has(date) ? (
                      <View style={[styles.dot, isSelected && styles.dotSelected]} />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.legend}>{t('log.calendarLegend')}</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function monthOf(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  return { year, month: month - 1 };
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8, 6, 20, 0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  card: { backgroundColor: '#1f1a3d', borderRadius: 20, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2a2350',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { opacity: 0 },
  month: { color: '#efeaff', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: {
    width: `${100 / 7}%`,
    color: '#8f86b8',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 6,
  },
  cell: { width: `${100 / 7}%`, height: 48, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: '#ff7a59' },
  day: { color: '#efeaff', fontSize: 15, fontWeight: '600', textAlign: 'center' },
  selectedText: { color: '#1a0d08', fontWeight: '800' },
  future: { color: '#4a4370' },
  // position absolute: the dot sits under the number without pushing it up
  dot: { position: 'absolute', bottom: 4, width: 5, height: 5, borderRadius: 3, backgroundColor: '#b9a8ff' },
  dotSelected: { backgroundColor: '#1a0d08' },
  legend: { color: '#8f86b8', fontSize: 12, textAlign: 'center' },
});
