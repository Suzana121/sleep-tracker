import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import { t } from '../i18n';

// המסך הראשון למי שלא מחוברת: ירח, משפט קצר, ושתי דרכים להמשיך
export default function WelcomeScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.art}>
        <View style={styles.glow}>
          <Ionicons name="moon" size={76} color="#ffe9b8" />
        </View>
        {/* כוכבים קטנים מסביב לירח */}
        <Ionicons name="sparkles" size={22} color="#b9a8ff" style={[styles.star, { top: 8, left: 18 }]} />
        <Ionicons name="star" size={12} color="#efeaff" style={[styles.star, { top: 30, right: 14 }]} />
        <Ionicons name="star" size={9} color="#b9a8ff" style={[styles.star, { bottom: 22, left: 6 }]} />
      </View>

      <Text style={styles.title}>{t('welcome.title')}</Text>
      <Text style={styles.sub}>{t('welcome.subtitle')}</Text>

      <View style={styles.actions}>
        <Pressable style={styles.button} onPress={() => router.push('/register')}>
          <Text style={styles.buttonText}>{t('welcome.getStarted')}</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => router.push('/login')} hitSlop={8}>
          <Text style={styles.secondaryText}>{t('welcome.haveAccount')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 28, gap: 14 },
  art: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  glow: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1f1a3d',
    borderWidth: 1,
    borderColor: '#352d63',
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: { position: 'absolute' },
  title: { color: '#efeaff', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  sub: { color: '#b3aad6', fontSize: 16, textAlign: 'center', maxWidth: 300, lineHeight: 22 },
  actions: { alignSelf: 'stretch', marginTop: 28, gap: 14 },
  button: { backgroundColor: '#ff7a59', borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  buttonText: { color: '#1a0d08', fontSize: 17, fontWeight: '800' },
  secondary: { alignItems: 'center', paddingVertical: 6 },
  secondaryText: { color: '#b9a8ff', fontSize: 15, fontWeight: '600' },
});
