import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import Text from '../components/AppText';
import { Link } from 'expo-router';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleRegister() {
    // בדיקה בצד הלקוח, לפני שפונים לשרת
    if (password !== confirm) {
      setError(t('auth.mismatch'));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // אחרי הרשמה מוצלחת Firebase גם מחבר אוטומטית, וה-layout מעביר לטאבים
      await register(email, password);
    } catch (e) {
      console.log('Register error:', e.code);
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.moon}>🌙</Text>
      <Text style={styles.title}>{t('auth.registerTitle')}</Text>
      <Text style={styles.sub}>{t('auth.registerSubtitle')}</Text>

      <AuthField
        label={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <AuthField
        label={t('auth.passwordHint')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      <AuthField
        label={t('auth.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoComplete="new-password"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.button, loading && styles.disabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.onAccent} />
        ) : (
          <Text style={styles.buttonText}>{t('auth.registerButton')}</Text>
        )}
      </Pressable>

      <Link href="/login" style={styles.link}>
        <Text>{t('auth.toLogin')}</Text>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.xxl, paddingVertical: 60, gap: 14 },
  moon: { fontSize: 44 },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '800' },
  sub: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, marginBottom: spacing.md },
  error: { color: colors.warning, fontSize: fontSizes.body },
  button: {
    marginTop: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.card,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: colors.onAccent, fontSize: fontSizes.heading, fontWeight: '800' },
  link: { color: colors.primary, fontSize: fontSizes.bodyLarge, textAlign: 'center', marginTop: spacing.sm },
});
