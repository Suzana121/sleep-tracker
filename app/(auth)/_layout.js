import { Stack } from 'expo-router';

// הסדר חשוב: welcome ראשון, ולכן הוא המסך שנפתח כשמגיעים לקבוצה
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#14112a' } }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
