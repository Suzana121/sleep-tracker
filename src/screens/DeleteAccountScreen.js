import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import AuthField from '../components/AuthField';
import PressableScale from '../components/PressableScale';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../utils/authErrors';
import { t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// Opened from Settings. Typing the password is also the confirmation, so there is no extra "are you sure?"
export default function DeleteAccountScreen() {
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const disabled = deleting || !password;

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount(password);
      // No navigation here: once the user is gone, the root layout goes to the welcome screen
    } catch (e) {
      console.log('Delete account error:', e.code);
      // There is no email field here, so "wrong email or password" would be confusing
      setError(e.code === 'auth/invalid-credential' ? t('deleteAccount.wrongPassword') : authErrorMessage(e));
      setDeleting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <ScreenHeader title={t('deleteAccount.title')} />
      <Text style={styles.text}>{t('deleteAccount.explain')}</Text>
      <Text style={styles.text}>{t('deleteAccount.healthNote')}</Text>

      <AuthField
        label={t('deleteAccount.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        editable={!deleting}
      />
      {error ? <Appear><Text style={styles.error}>{error}</Text></Appear> : null}

      <PressableScale
        style={[styles.button, disabled && styles.disabled]}
        onPress={handleDelete}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: deleting }}
        accessibilityLabel={t('deleteAccount.button')}
      >
        {deleting ? (
          <ActivityIndicator color={colors.warning} />
        ) : (
          <Text style={styles.buttonText}>{t('deleteAccount.button')}</Text>
        )}
      </PressableScale>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.lg },
  text: { color: colors.textMuted, fontSize: fontSizes.bodyLarge },
  error: { color: colors.warning, fontSize: fontSizes.body },
  button: {
    marginTop: spacing.sm,
    borderColor: colors.warning,
    borderWidth: 1,
    borderRadius: radius.pill,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: colors.warning, fontSize: fontSizes.heading, fontWeight: '500' },
});
