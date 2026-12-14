import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
// מייבאים את הקומפוננטה שלנו. הנתיב יחסי לקובץ App.js
import StatTile from './src/components/StatTile';

// נתונים לדוגמה. בבלוק 4 הם יגיעו מ-Firebase
const lastNight = {
  hours: '7:20',
  quality: 4,
  weekAverage: '6:52',
};

export default function App() {
  const userName = 'אחי';

  return (
    <View style={styles.screen}>
      <Text style={styles.hello}>בוקר טוב, {userName} 🌙</Text>
      <Text style={styles.title}>הלילה שלך</Text>

      {/* שורה ראשונה: שתי כרטיסיות זו לצד זו */}
      <View style={styles.row}>
        <StatTile label="שעות שינה" value={lastNight.hours} unit="ש׳" hint ="+20 דק מאתמול" />
        <StatTile label="איכות" value={lastNight.quality} unit="/5" accent="#ffe9b8" />

      </View>

      {/* שורה שנייה: כרטיסייה אחת, לכן היא תופסת את כל הרוחב */}
      <View style={styles.row}>
        <StatTile label="ממוצע שבועי" value={lastNight.weekAverage} unit="ש׳" accent="#ff7a59" />
                <StatTile label="שעת קימה" value="7:00" accent="#ff7a59" />

      </View>

      <StatusBar style="light" /> 
      {/* שעון וסוללה בלבן, כי הרקע כהה */}
      
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#14112a',
    paddingTop: 80,           // מרווח מהשעון למעלה
    paddingHorizontal: 20,
    gap: 12,                 // רווח בין הילדים, כמו gap ב-CSS
  },
  hello: { color: '#b3aad6', fontSize: 16 },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  row: {
    flexDirection: 'row',     // הילדים זה לצד זה, לא זה מתחת לזה
    gap: 12,
  },
});