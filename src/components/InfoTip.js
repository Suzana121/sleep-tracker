import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './AppText';
import Appear from './Appear';
import { bubblePlace } from '../utils/bubblePlace';
import { direction, t } from '../i18n';
import { colors, fontSizes, radius, spacing } from '../theme';

const ICON = 18;

// A small (i) next to a title. A tap opens a bubble with the explanation, and a tap outside it closes it.
// Only for explanations: errors, warnings and her own numbers stay on the screen
export default function InfoTip({ text }) {
  const icon = useRef(null);
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [iconTop, setIconTop] = useState(0); // where the icon is on the screen. Kept while closing, so the bubble doesn't jump
  const close = () => setOpen(false);

  function show() {
    icon.current?.measureInWindow((_x, y) => {
      setIconTop(y);
      setOpen(true);
    });
  }

  return (
    <>
      <Pressable
        ref={icon}
        onPress={show}
        hitSlop={13}
        accessibilityRole="button"
        accessibilityLabel={`${t('common.info')}: ${text}`}
      >
        <Ionicons name="information-circle-outline" size={ICON} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="none" onRequestClose={close}>
        {/* The bubble is outside the app's main layout, so it needs the text direction again */}
        <View style={[styles.screen, { direction: direction() }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel={t('common.back')} />
          <View style={[styles.place, bubblePlace(iconTop, ICON, height)]}>
            <Appear style={styles.bubble}>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.content} bounces={false}>
                <Text style={styles.text}>{text}</Text>
              </ScrollView>
            </Appear>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  place: { position: 'absolute', left: spacing.xl, right: spacing.xl },
  bubble: {
    backgroundColor: colors.sheet,
    borderColor: colors.highlightBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
    flexShrink: 1,
  },
  scroll: { flexGrow: 0 },
  content: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  text: { color: colors.text, fontSize: fontSizes.body, lineHeight: 20 },
});
