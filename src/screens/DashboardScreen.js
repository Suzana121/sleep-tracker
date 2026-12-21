import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import StatTile from '../components/StatTile';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n';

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
    Alert.alert(t('dashboard.logoutConfirm'), user.email, [
      { text: t('common.cancel'), style: 'cancel' },
      // אחרי signOut ה-user הופך ל-null, וה-layout מחזיר למסך ההתחברות
      { text: t('dashboard.logout'), style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Text style={styles.hello}>{t('dashboard.greeting', { name: userName })}</Text>
        <Pressable onPress={confirmLogout} hitSlop={10}>
          <Text style={styles.logout}>{t('dashboard.logout')}</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>{t('dashboard.title')}</Text>

      <View style={styles.row}>
        <StatTile label={t('dashboard.sleepHours')} value={lastNight.hours} unit={t('dashboard.hoursUnit')} hint={t('dashboard.vsYesterday')} />
        <StatTile label={t('dashboard.quality')} value={lastNight.quality} unit={t('dashboard.outOf5')} accent="#ffe9b8" />
      </View>

      <View style={styles.row}>
        <StatTile label={t('dashboard.weekAverage')} value={lastNight.weekAverage} unit={t('dashboard.hoursUnit')} accent="#ff7a59" />
        <StatTile label={t('dashboard.wakeTime')} value={lastNight.wakeTime} accent="#ff7a59" />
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
