import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// המסך הראשון למי שלא מחוברת: ירח, משפט קצר, ושתי דרכים להמשיך
export default function WelcomeScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.art}>
        <View style={styles.glow}>
          <Ionicons name="moon" size={76} color={colors.highlight} />
        </View>
        {/* כוכבים קטנים מסביב לירח */}
        <Ionicons name="sparkles" size={22} color={colors.primary} style={[styles.star, { top: 8, left: 18 }]} />
        <Ionicons name="star" size={12} color={colors.text} style={[styles.star, { top: 30, right: 14 }]} />
        <Ionicons name="star" size={9} color={colors.primary} style={[styles.star, { bottom: 22, left: 6 }]} />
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
  art: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  glow: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: { position: 'absolute' },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  sub: { color: colors.textMuted, fontSize: fontSizes.lead, textAlign: 'center', maxWidth: 300, lineHeight: 22 },
  actions: { alignSelf: 'stretch', marginTop: 28, gap: 14 },
  button: { backgroundColor: colors.accent, borderRadius: radius.card, paddingVertical: spacing.lg, alignItems: 'center' },
  buttonText: { color: colors.onAccent, fontSize: fontSizes.heading, fontWeight: '800' },
  secondary: { alignItems: 'center', paddingVertical: 6 },
  secondaryText: { color: colors.primary, fontSize: fontSizes.bodyLarge, fontWeight: '600' },
});
