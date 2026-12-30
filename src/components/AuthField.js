import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Text from './AppText';
import Animated from 'react-native-reanimated';
import { transition } from '../motion';
import { fontFor } from '../fonts';
import { inputAlign } from '../utils/inputAlign';
import { colors, fontSizes, spacing, radius } from '../theme';

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

// שדה טקסט עם תווית. את כל השאר (secureTextEntry, keyboardType...) מעבירים הלאה ל-TextInput
export default function AuthField({ label, value, onChangeText, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <AnimatedInput
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, transition('borderColor'), focused && styles.focused, { fontFamily: fontFor('400'), textAlign: inputAlign() }]} // TextInput isn't AppText, so it gets its font here
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  label: { color: colors.textMuted, fontSize: fontSizes.body },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    height: 52,
    color: colors.text,
    fontSize: fontSizes.lead,
  },
  focused: { borderColor: colors.primary },
});
