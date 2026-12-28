import { Stack } from 'expo-router';
import { glassScreenLayout } from '../../src/components/GlassScreen';

// anchor: המסך שנפתח כשמגיעים לקבוצה (גם בפתיחה של האפליקציה וגם אחרי התנתקות)
export const unstable_settings = { anchor: 'welcome' };

export default function AuthLayout() {
  return (
    <Stack screenLayout={glassScreenLayout} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
