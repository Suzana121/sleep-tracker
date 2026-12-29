import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Text from './AppText';
import Appear from './Appear';
import IconCircle from './IconCircle';
import PressableScale from './PressableScale';
import { direction, t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

// "Are you sure?" in the app's own look, instead of the phone's plain alert.
// A tap outside, the back button and "Cancel" all close it without doing anything
export default function ConfirmModal({ visible, icon, title, text, confirmLabel, onConfirm, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      {/* The popup is outside the app's main layout, so it needs the text direction again */}
      <View style={[styles.screen, { direction: direction() }]} accessibilityViewIsModal>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.cancel')} />
        <Appear style={styles.card}>
          <IconCircle icon={icon} color={colors.warning} />
          <View style={styles.texts}>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            {text ? <Text style={styles.text}>{text}</Text> : null}
          </View>
          <View style={styles.actions}>
            <PressableScale style={styles.button} onPress={onClose} accessibilityRole="button">
              <Text style={styles.cancel}>{t('common.cancel')}</Text>
            </PressableScale>
            <PressableScale style={[styles.button, styles.confirm]} onPress={onConfirm} accessibilityRole="button">
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </PressableScale>
          </View>
        </Appear>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, backgroundColor: colors.overlay },
  card: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.large,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sheet,
  },
  texts: { alignItems: 'center', gap: spacing.xs },
  title: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: fontSizes.bodyLarge, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch', marginTop: spacing.xs },
  button: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.cardRaised,
  },
  confirm: { backgroundColor: colors.warning },
  cancel: { color: colors.text, fontSize: fontSizes.lead, fontWeight: '500', textAlign: 'center' },
  confirmText: { color: colors.onAccent, fontSize: fontSizes.lead, fontWeight: '600', textAlign: 'center' },
});
