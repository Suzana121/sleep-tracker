import { Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';
import { TIME_STEP, addMinutes, formatTime } from '../utils/sleepMath';

// לא מחזיקה state! מקבלת את השעה מההורה, ומבקשת ממנו לשנות דרך onChange
export default function TimeStepper({ label, minutes, onChange }) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable style={styles.btn} onPress={() => onChange(addMinutes(minutes, -TIME_STEP))}>
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Text style={styles.time}>{formatTime(minutes)}</Text>
        <Pressable style={styles.btn} onPress={() => onChange(addMinutes(minutes, TIME_STEP))}>
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: '#1f1a3d', borderRadius: 16, padding: 12, gap: 8 },
  label: { color: '#b3aad6', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2a2350',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#efeaff', fontSize: 22, fontWeight: '700' },
  time: { color: '#efeaff', fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
});