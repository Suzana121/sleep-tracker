import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';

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
      setError('הסיסמאות לא זהות.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // אחרי הרשמה מוצלחת Firebase גם מחבר אוטומטית, וה-layout מעביר לטאבים
      await register(email, password);
    } catch (e) {
      console.log('שגיאה בהרשמה:', e.code);
      setError(authErrorMessage(e));
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.moon}>🌙</Text>
      <Text style={styles.title}>חשבון חדש</Text>
      <Text style={styles.sub}>הלילות שלך יישמרו רק בשבילך</Text>

      <AuthField
        label="אימייל"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <AuthField
        label="סיסמה (לפחות 6 תווים)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
      />
      <AuthField
        label="סיסמה שוב"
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
          <ActivityIndicator color="#1a0d08" />
        ) : (
          <Text style={styles.buttonText}>הרשמה</Text>
        )}
      </Pressable>

      <Link href="/login" style={styles.link}>
        <Text>כבר יש לך חשבון? להתחברות</Text>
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
