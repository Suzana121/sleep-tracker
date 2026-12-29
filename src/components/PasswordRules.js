import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { MIN_PASSWORD, passwordChecks } from '../utils/signUp';
import { t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// What a password needs, under its field. Each line gets a check mark while typing
export default function PasswordRules({ password }) {
  return (
    <View style={styles.list}>
      {Object.entries(passwordChecks(password)).map(([rule, met]) => (
        <View key={rule} style={styles.row} accessible accessibilityRole="checkbox" accessibilityState={{ checked: met }}>
          <Ionicons name={met ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={met ? colors.success : colors.textFaint} />
          <Text style={[styles.text, met && styles.met]}>{t(`auth.rules.${rule}`, { min: MIN_PASSWORD })}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs, marginTop: -spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { color: colors.textMuted, fontSize: fontSizes.small, flexShrink: 1 },
  met: { color: colors.success },
});
