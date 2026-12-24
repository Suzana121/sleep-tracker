import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import MoonOrb from '../components/MoonOrb';
import { useHealth } from '../context/HealthContext';
import { healthApp } from '../services/healthService';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// Shown once, after logging in and before the dashboard: use the phone's health app or not.
// Both buttons save a choice, and then the root layout moves on to the dashboard by itself
export default function ConnectHealthScreen() {
  const { changeConnected } = useHealth();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(null); // the key of the error text, or null

  async function choose(next) {
    setBusy(true);
    setFailed(null);
    try {
      await changeConnected(next);
    } catch (e) {
      console.log('Health connect error:', e);
      setFailed(e.denied ? 'health.denied' : 'health.connectError');
      setBusy(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <MoonOrb size={180} />
        <Text style={styles.title}>{t('health.connectTitle', { app: healthApp })}</Text>
        <Text style={styles.sub}>{t('health.connectText', { app: healthApp })}</Text>
      </View>

      <View style={styles.actions}>
        {failed ? <Text style={styles.error}>{t(failed, { app: healthApp })}</Text> : null}
        <Pressable style={styles.button} onPress={() => choose(true)} disabled={busy} accessibilityRole="button">
          {busy ? (
            <ActivityIndicator color={colors.onAccent} />
          ) : (
            <Text style={styles.buttonText}>{t('health.connect', { app: healthApp })}</Text>
          )}
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => choose(false)} disabled={busy} accessibilityRole="button">
          <Text style={styles.secondaryText}>{t('health.notNow')}</Text>
        </Pressable>
        <Text style={styles.hint}>{t('health.changeLater')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.xxl, paddingTop: 110, paddingBottom: 48 },
  top: { flex: 1, alignItems: 'center', gap: 14 },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', textAlign: 'center', lineHeight: 40, marginTop: 30 },
  sub: { color: colors.textMuted, fontSize: fontSizes.heading, fontWeight: '300', textAlign: 'center', maxWidth: 320, lineHeight: 25 },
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
  hint: { color: colors.textFaint, fontSize: fontSizes.small, textAlign: 'center' },
  error: { color: colors.warning, fontSize: fontSizes.body, textAlign: 'center' },
});
