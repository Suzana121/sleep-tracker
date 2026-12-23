import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import MoonOrb from '../components/MoonOrb';
import { Link } from 'expo-router';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

export default function LoginScreen() {
  const { login, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null); // הודעה טובה: נשלח מייל לאיפוס
  const [sending, setSending] = useState(false);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      await login(email, password);
      // אין כאן router.push: כש-user משתנה, ה-layout מעביר לטאבים לבד
    } catch (e) {
      console.log('Login error:', e.code);
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  // שכחתי סיסמה: שולחים מייל לאיפוס לכתובת שבשדה
  async function handleForgot() {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError(t('auth.forgotNeedsEmail'));
      return;
    }
    setSending(true);
    try {
      await resetPassword(email);
      // Firebase לא מגלה אם יש חשבון עם המייל הזה (כדי שאי אפשר יהיה לנחש), אז גם ההודעה לא
      setNotice(t('auth.resetSent', { email: email.trim() }));
    } catch (e) {
      console.log('Reset error:', e.code);
      setError(authErrorMessage(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.moon}>
        <MoonOrb size={96} />
      </View>
      <Text style={styles.title}>{t('auth.loginTitle')}</Text>
      <Text style={styles.sub}>{t('auth.loginSubtitle')}</Text>

      <AuthField
        label={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <AuthField
        label={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
      />

      <PressableScale onPress={handleForgot} disabled={sending} hitSlop={8} style={styles.forgot}>
        <Text style={[styles.forgotText, error && styles.forgotStrong]}>
          {sending ? t('auth.sendingReset') : t('auth.forgot')}
        </Text>
      </PressableScale>

      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}
      {notice ? <Appear><Text style={styles.notice}>{notice}</Text></Appear> : null}

      <PressableScale
        style={[styles.button, loading && styles.disabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.onAccent} />
        ) : (
          <Text style={styles.buttonText}>{t('auth.loginButton')}</Text>
        )}
      </PressableScale>

      {/* Link הוא כמו a href, אבל בין מסכים */}
      <Link href="/register" style={styles.link}>
        <Text>{t('auth.toRegister')}</Text>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.xxl, paddingVertical: 60, gap: 14 },
  moon: { alignSelf: 'flex-start', marginStart: -14, marginBottom: -spacing.sm },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', letterSpacing: -0.4 },
  sub: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, marginBottom: spacing.md },
  error: { color: colors.warning, fontSize: fontSizes.body },
  notice: { color: colors.success, fontSize: fontSizes.body },
  forgot: { alignSelf: 'flex-start', marginTop: -4 },
  forgotText: { color: colors.primary, fontSize: fontSizes.body },
  forgotStrong: { fontWeight: '800', textDecorationLine: 'underline' }, // אחרי סיסמה שגויה: בולט יותר
  button: {
    marginTop: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: colors.onAccent, fontSize: fontSizes.heading, fontWeight: '500' },
  link: { color: colors.primary, fontSize: fontSizes.bodyLarge, textAlign: 'center', marginTop: spacing.sm },
});
