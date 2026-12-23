import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import MoonOrb from '../components/MoonOrb';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// המסך הראשון למי שלא מחוברת: ירח בבועת זכוכית, משפט קצר, ושתי דרכים להמשיך
export default function WelcomeScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <MoonOrb size={220} />
        <Appear index={1}>
          <Text style={styles.title}>{t('welcome.title')}</Text>
        </Appear>
        <Appear index={2}>
          <Text style={styles.sub}>{t('welcome.subtitle')}</Text>
        </Appear>
      </View>

      <Appear index={4} style={styles.actions}>
        <PressableScale style={styles.button} onPress={() => router.push('/register')}>
          <Text style={styles.buttonText}>{t('welcome.getStarted')}</Text>
        </PressableScale>
        <PressableScale style={styles.secondary} onPress={() => router.push('/login')}>
          <Text style={styles.secondaryText}>{t('welcome.haveAccount')}</Text>
        </PressableScale>
      </Appear>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xxl, paddingTop: 110, paddingBottom: 48 },
  top: { flex: 1, alignItems: 'center', gap: 14 },
  title: { color: colors.text, fontSize: 34, fontWeight: '700', textAlign: 'center', lineHeight: 40, letterSpacing: -0.5, marginTop: 30 },
  sub: { color: colors.textMuted, fontSize: fontSizes.heading, fontWeight: '300', textAlign: 'center', maxWidth: 300, lineHeight: 25 },
  actions: { gap: spacing.md },
  button: { backgroundColor: colors.accent, borderRadius: radius.pill, height: 56, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onAccent, fontSize: fontSizes.heading, fontWeight: '500' },
  secondary: {
    backgroundColor: colors.cardRaised,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.pill,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: colors.text, fontSize: fontSizes.heading },
});
