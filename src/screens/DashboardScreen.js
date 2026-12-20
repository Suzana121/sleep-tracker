import { StyleSheet, Text, View } from 'react-native';
import StatTile from '../components/StatTile';

const lastNight = {
  hours: '7:20',
  quality: 4,
  weekAverage: '6:52',
  wakeTime: '7:00',
};

export default function DashboardScreen() {
  const userName = 'סוזנה';

  return (
    <View style={styles.screen}>
      <Text style={styles.hello}>בוקר טוב, {userName} 🌙</Text>
      <Text style={styles.title}>הלילה שלך</Text>

      <View style={styles.row}>
        <StatTile label="שעות שינה" value={lastNight.hours} unit="ש׳" hint="+20 דק׳ מאתמול" />
        <StatTile label="איכות" value={lastNight.quality} unit="מתוך 5" accent="#ffe9b8" />
      </View>

      <View style={styles.row}>
        <StatTile label="ממוצע שבועי" value={lastNight.weekAverage} unit="ש׳" accent="#ff7a59" />
        <StatTile label="שעת קימה" value={lastNight.wakeTime} accent="#ff7a59" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 80, paddingHorizontal: 20, gap: 12 },
  hello: { color: '#b3aad6', fontSize: 16 },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
});