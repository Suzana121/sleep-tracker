import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet } from 'react-native';
import Text from '../components/AppText';
import { Link } from 'expo-router';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { t } from '../i18n';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      // אין כאן router.push: כש-user משתנה, ה-layout מעביר לטאבים לבד
    } catch (e) {
      console.log('Login error:', e.code);
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.moon}>🌙</Text>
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

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.button, loading && styles.disabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#1a0d08" />
        ) : (
          <Text style={styles.buttonText}>{t('auth.loginButton')}</Text>
        )}
      </Pressable>

      {/* Link הוא כמו a href, אבל בין מסכים */}
      <Link href="/register" style={styles.link}>
        <Text>{t('auth.toRegister')}</Text>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 60, gap: 14 },
  moon: { fontSize: 44 },
  title: { color: '#efeaff', fontSize: 32, fontWeight: '800' },
  sub: { color: '#b3aad6', fontSize: 15, marginBottom: 12 },
  error: { color: '#ff7a59', fontSize: 14 },
  button: {
    marginTop: 8,
    backgroundColor: '#ff7a59',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#1a0d08', fontSize: 17, fontWeight: '800' },
  link: { color: '#b9a8ff', fontSize: 15, textAlign: 'center', marginTop: 8 },
});
