import { StyleSheet, TextInput, View } from 'react-native';
import Text from './AppText';

// שדה טקסט עם תווית. את כל השאר (secureTextEntry, keyboardType...) מעבירים הלאה ל-TextInput
export default function AuthField({ label, value, onChangeText, ...inputProps }) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#6f6799"
        autoCapitalize="none"
        autoCorrect={false}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  label: { color: '#b3aad6', fontSize: 14 },
  input: {
    backgroundColor: '#1f1a3d',
    borderWidth: 1,
    borderColor: '#352d63',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#efeaff',
    fontSize: 16,
    textAlign: 'left', // start: left in English, right in Hebrew
  },
});
