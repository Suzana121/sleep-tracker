import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import PressableScale from '../components/PressableScale';
import MoonOrb from '../components/MoonOrb';
import { useHealth } from '../context/HealthContext';
import { healthApp } from '../services/healthService';
import { t } from '../i18n';
import { colors, fontSizes, spacing, radius } from '../theme';

// Shown once, after creating the account (or logging in on a new phone) and before the dashboard: use the phone's health app or not.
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
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.top}>
        <MoonOrb size={180} />
        <Appear index={1}>
          <Text style={styles.title}>{t('health.connectTitle', { app: healthApp })}</Text>
        </Appear>
        <Appear index={2}>
          <Text style={styles.sub}>{t('health.connectText', { app: healthApp })}</Text>
        </Appear>
        {/* Samsung Health reaches the app only through Health Connect */}
        {Platform.OS === 'android' ? (
          <Appear index={3}>
            <Text style={styles.hint}>{t('health.samsung')}</Text>
          </Appear>
        ) : null}
      </View>

      <Appear index={4} style={styles.actions}>
        {failed ? <Appear><Text style={styles.error}>{t(failed, { app: healthApp })}</Text></Appear> : null}
        <PressableScale style={styles.button} onPress={() => choose(true)} disabled={busy} accessibilityRole="button">
          {busy ? (
            <ActivityIndicator color={colors.onAccent} />
          ) : (
            <Text style={styles.buttonText}>{t('health.connect', { app: healthApp })}</Text>
          )}
        </PressableScale>
        <PressableScale style={styles.secondary} onPress={() => choose(false)} disabled={busy} accessibilityRole="button">
          <Text style={styles.secondaryText}>{t('health.notNow')}</Text>
        </PressableScale>
        <Text style={styles.hint}>{t('health.changeLater')}</Text>
      </Appear>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, gap: spacing.xxl, paddingHorizontal: spacing.xxl, paddingTop: 90, paddingBottom: 48 },
  top: { flexGrow: 1, alignItems: 'center', gap: 14 },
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
