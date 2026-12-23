import { StyleSheet, TextInput, View } from 'react-native';
import Text from './AppText';
import { fontFor } from '../fonts';
import { colors, fontSizes, spacing, radius } from '../theme';

// שדה טקסט עם תווית. את כל השאר (secureTextEntry, keyboardType...) מעבירים הלאה ל-TextInput
export default function AuthField({ label, value, onChangeText, ...inputProps }) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, { fontFamily: fontFor('400') }]} // TextInput isn't AppText, so it gets its font here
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
    textAlign: 'left', // start: left in English, right in Hebrew
  },
});
