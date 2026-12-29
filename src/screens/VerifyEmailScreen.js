import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import MoonOrb from '../components/MoonOrb';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

const RESEND_AFTER = 30 * 1000; // Firebase blocks an address that asks for too many emails

// After signing up: open the link in the email, and only then the app opens
export default function VerifyEmailScreen() {
  const { user, linkFailed, checkVerified, resendLink, logout } = useAuth();
  const [checking, setChecking] = useState(false);
  const [waiting, setWaiting] = useState(false); // a link was just sent again
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  // Coming back from the mail app checks by itself
  const check = useRef(checkVerified);
  useEffect(() => {
    check.current = checkVerified;
  }, [checkVerified]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') check.current().catch((e) => console.log('Verify check error:', e.code));
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), RESEND_AFTER);
    return () => clearTimeout(timer);
  }, [waiting]);

  async function run(action) {
    setNotice(null);
    setError(null);
    try {
      await action();
    } catch (e) {
      console.log('Verify email error:', e.code);
      setError(authErrorMessage(e));
    }
  }

  async function handleCheck() {
    setChecking(true);
    await run(async () => {
      if (!(await checkVerified())) setError(t('verify.notYet'));
    });
    setChecking(false);
  }

  const handleResend = () =>
    run(async () => {
      await resendLink();
      setWaiting(true);
      setNotice(t('verify.resent'));
    });

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.top}>
        <MoonOrb size={160} />
        <Text style={styles.title}>{t('verify.title')}</Text>
        <Text style={styles.sub}>{t(linkFailed ? 'verify.sendFailed' : 'verify.text')}</Text>
        <Text style={styles.email} numberOfLines={1} adjustsFontSizeToFit>{user?.email}</Text>
        {linkFailed ? null : <Text style={styles.hint}>{t('verify.spam')}</Text>}
      </View>

      <View style={styles.actions}>
        {error ? <Appear key={error}><Text style={styles.error}>{error}</Text></Appear> : null}
        {notice ? <Appear><Text style={styles.notice}>{notice}</Text></Appear> : null}
        <PressableScale style={styles.button} onPress={handleCheck} disabled={checking} accessibilityRole="button">
          {checking ? <ActivityIndicator color={colors.onAccent} /> : <Text style={styles.buttonText}>{t('verify.check')}</Text>}
        </PressableScale>
        <PressableScale
          style={[styles.secondary, waiting && styles.disabled]}
          onPress={handleResend}
          disabled={waiting}
          accessibilityRole="button"
          accessibilityState={{ disabled: waiting }}
        >
          <Text style={styles.secondaryText}>{t('verify.resend')}</Text>
        </PressableScale>
        <PressableScale style={styles.link} onPress={logout} accessibilityRole="button">
          <Text style={styles.linkText}>{t('verify.otherEmail')}</Text>
        </PressableScale>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'space-between', gap: spacing.xxl, paddingHorizontal: spacing.xxl, paddingTop: 90, paddingBottom: 48 },
  top: { alignItems: 'center', gap: spacing.md },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', textAlign: 'center', marginTop: spacing.lg },
  sub: { color: colors.textMuted, fontSize: fontSizes.heading, fontWeight: '300', textAlign: 'center', maxWidth: 320, lineHeight: 25 },
  email: { color: colors.primary, fontSize: fontSizes.heading, fontWeight: '500', textAlign: 'center', maxWidth: '100%' },
  hint: { color: colors.textFaint, fontSize: fontSizes.body, textAlign: 'center' },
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
  disabled: { opacity: 0.6 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: colors.primary, fontSize: fontSizes.bodyLarge, textAlign: 'center' },
  error: { color: colors.warning, fontSize: fontSizes.body, textAlign: 'center' },
  notice: { color: colors.success, fontSize: fontSizes.body, textAlign: 'center' },
});
