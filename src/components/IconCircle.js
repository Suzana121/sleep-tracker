import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// A small icon in a circle tinted with its own color
export default function IconCircle({ icon, color }) {
  return (
    <View style={[styles.circle, { backgroundColor: `${color}2e` }]}>
      <Ionicons name={icon} size={19} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
