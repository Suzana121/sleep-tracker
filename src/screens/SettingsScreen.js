import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import Appear from '../components/Appear';
import GlassCard from '../components/GlassCard';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { useLanguage } from '../context/LanguageContext';
import { healthApp } from '../services/healthService';
import { LANGUAGES, t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// One language in the list, with a check mark next to the picked one
function LanguageRow({ label, selected, onPress }) {
  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <Text style={[styles.rowText, selected && styles.rowTextOn]}>{label}</Text>
      {selected ? <Appear><Ionicons name="checkmark" size={20} color={colors.primary} /></Appear> : null}
    </Pressable>
  );
}

// The switch for the phone's health app: the same choice as on the screen before the dashboard
function HealthRow() {
  const { connected, changeConnected } = useHealth();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(null); // the key of the error text, or null

  async function change(next) {
    setBusy(true);
    setFailed(null);
    try {
      await changeConnected(next);
    } catch (e) {
      console.log('Health connect error:', e);
      setFailed(e.denied ? 'health.denied' : 'health.connectError');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.row}>
      <View style={styles.rowBox}>
        <Text style={styles.rowText}>{healthApp}</Text>
        <Text style={styles.hint}>{t(connected ? 'health.settingOn' : 'health.settingOff')}</Text>
        {failed ? <Text style={styles.error}>{t(failed, { app: healthApp })}</Text> : null}
      </View>
      <Switch
        style={styles.switch}
        value={connected}
        onValueChange={change}
        disabled={busy}
        trackColor={{ false: colors.cardRaised, true: colors.ringStart }}
        thumbColor={colors.text}
        accessibilityLabel={healthApp}
      />
    </View>
  );
}

// Opened by the person icon on the dashboard
export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { choice, changeLanguage } = useLanguage();

  function confirmLogout() {
    Alert.alert(t('dashboard.logoutConfirm'), user.email, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('dashboard.logout'), style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <ScreenHeader title={t('settings.title')} />

      <Appear index={0} style={styles.group}>
        <Text style={styles.section}>{t('settings.account')}</Text>
        <GlassCard style={styles.list}>
          <View style={styles.row}>
            <Text style={styles.rowText} numberOfLines={1}>{user.email}</Text>
          </View>
          <View style={styles.line} />
          <Pressable style={styles.row} onPress={confirmLogout} accessibilityRole="button">
            <Text style={[styles.rowText, styles.logout]}>{t('dashboard.logout')}</Text>
          </Pressable>
        </GlassCard>
      </Appear>

      <Appear index={1} style={styles.group}>
        <Text style={styles.section}>{t('settings.language')}</Text>
        <GlassCard style={styles.list}>
          <LanguageRow label={t('settings.sameAsPhone')} selected={choice === null} onPress={() => changeLanguage(null)} />
          {LANGUAGES.map(({ code, name }) => (
            <View key={code}>
              <View style={styles.line} />
              <LanguageRow label={name} selected={choice === code} onPress={() => changeLanguage(code)} />
            </View>
          ))}
        </GlassCard>
      </Appear>

      {healthApp ? (
          <Appear index={2} style={styles.group}>
            <Text style={styles.section}>{t('settings.sleepData')}</Text>
            <GlassCard style={styles.list}>
              <HealthRow />
            </GlassCard>
          </Appear>
      ) : null}

      <Appear index={3} style={styles.group}>
        <Text style={styles.section}>{t('settings.notifications')}</Text>
        <GlassCard style={styles.list}>
          <Pressable style={styles.row} onPress={() => Linking.openSettings()} accessibilityRole="button">
            <Text style={styles.rowText}>{t('settings.phoneSettings')}</Text>
            <Ionicons name="open-outline" size={18} color={colors.textMuted} />
          </Pressable>
        </GlassCard>
      </Appear>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.md },
  group: { gap: spacing.md },
  section: { color: colors.textMuted, fontSize: fontSizes.body, fontWeight: '500', marginTop: spacing.sm },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: spacing.md },
  rowText: { color: colors.text, fontSize: fontSizes.lead, flexShrink: 1 },
  rowBox: { flex: 1, gap: 2, paddingVertical: spacing.sm },
  hint: { color: colors.textMuted, fontSize: fontSizes.small },
  error: { color: colors.warning, fontSize: fontSizes.small },
  switch: { alignSelf: 'center' }, // on iPhone a Switch sticks to the top of its row by itself
  rowTextOn: { fontWeight: '600' },
  line: { height: 1, backgroundColor: colors.border },
  logout: { color: colors.warning },
});
