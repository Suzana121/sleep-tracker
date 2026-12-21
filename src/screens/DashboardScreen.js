import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import StatTile from '../components/StatTile';
import { useAuth } from '../context/AuthContext';

const lastNight = {
  hours: '7:20',
  quality: 4,
  weekAverage: '6:52',
  wakeTime: '7:00',
};

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  // 'suzana@gmail.com' -> 'suzana'
  const userName = user.email.split('@')[0];

  function confirmLogout() {
    Alert.alert('להתנתק?', user.email, [
      { text: 'ביטול', style: 'cancel' },
      // אחרי signOut ה-user הופך ל-null, וה-layout מחזיר למסך ההתחברות
      { text: 'התנתקות', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Text style={styles.hello}>בוקר טוב, {userName} 🌙</Text>
        <Pressable onPress={confirmLogout} hitSlop={10}>
          <Text style={styles.logout}>התנתקות</Text>
        </Pressable>
      </View>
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
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { color: '#b3aad6', fontSize: 16 },
  logout: { color: '#ff7a59', fontSize: 15, fontWeight: '700' },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
});
