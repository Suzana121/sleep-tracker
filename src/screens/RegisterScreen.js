import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import MoonOrb from '../components/MoonOrb';
import { Link } from 'expo-router';
import AuthField from '../components/AuthField';
import PasswordRules from '../components/PasswordRules';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { cleanName, isStrongPassword, isValidEmail, MAX_NAME } from '../utils/signUp';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleRegister() {
    // בדיקה בצד הלקוח, לפני שפונים לשרת
    let problem = null;
    if (!cleanName(name)) problem = 'auth.nameMissing';
    else if (!isValidEmail(email)) problem = 'auth.errors.auth/invalid-email';
    else if (!isStrongPassword(password)) problem = 'auth.errors.auth/weak-password';
    else if (password !== confirm) problem = 'auth.mismatch';
    if (problem) {
      setError(t(problem));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // אחרי הרשמה מוצלחת Firebase גם מחבר אוטומטית, וה-layout מעביר למסך של אימות המייל
      await register(name, email, password);
    } catch (e) {
      console.log('Register error:', e.code);
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.moon}>
        <MoonOrb size={96} />
      </View>
      <Text style={styles.title}>{t('auth.registerTitle')}</Text>
      <Text style={styles.sub}>{t('auth.registerSubtitle')}</Text>

      <AuthField
        label={t('auth.name')}
        value={name}
        onChangeText={setName}
        autoComplete="given-name"
        autoCapitalize="words"
        maxLength={MAX_NAME}
      />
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
        autoComplete="new-password"
      />
      <PasswordRules password={password} />
      <AuthField
        label={t('auth.confirmPassword')}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoComplete="new-password"
      />

      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}

      <PressableScale
        style={[styles.button, loading && styles.disabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.onAccent} />
        ) : (
          <Text style={styles.buttonText}>{t('auth.registerButton')}</Text>
        )}
      </PressableScale>

      <Link href="/login" style={styles.link}>
        <Text>{t('auth.toLogin')}</Text>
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
