import { Alert, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from '../components/AppText';
import GlassCard from '../components/GlassCard';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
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
      {selected ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
    </Pressable>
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

      <Text style={styles.section}>{t('settings.notifications')}</Text>
      <GlassCard style={styles.list}>
        <Pressable style={styles.row} onPress={() => Linking.openSettings()} accessibilityRole="button">
          <Text style={styles.rowText}>{t('settings.phoneSettings')}</Text>
          <Ionicons name="open-outline" size={18} color={colors.textMuted} />
        </Pressable>
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 72, paddingHorizontal: spacing.xl, paddingBottom: 60, gap: spacing.md },
  section: { color: colors.textMuted, fontSize: fontSizes.body, fontWeight: '500', marginTop: spacing.sm },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: spacing.md },
  rowText: { color: colors.text, fontSize: fontSizes.lead, flexShrink: 1 },
  rowTextOn: { fontWeight: '600' },
  line: { height: 1, backgroundColor: colors.border },
  logout: { color: colors.warning },
});
