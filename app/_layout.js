import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// השורש של כל האפליקציה. בבלוק 5 נוסיף כאן את בדיקת ההתחברות
export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="light" />
    </>
  );
}