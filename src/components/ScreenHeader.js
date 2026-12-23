import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import { isRTL, t } from '../i18n';
import { colors, fontSizes, spacing } from '../theme';

// A round back button and the title, for screens that open on top of the tabs
export default function ScreenHeader({ title }) {
  return (
    <View style={styles.header}>
      <Pressable
        style={styles.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
      >
        <Ionicons name={isRTL() ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.text} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700', flexShrink: 1 },
});
