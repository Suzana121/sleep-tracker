import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {
  Heebo_200ExtraLight,
  Heebo_300Light,
  Heebo_400Regular,
  Heebo_500Medium,
  Heebo_600SemiBold,
  Heebo_700Bold,
  Heebo_800ExtraBold,
} from '@expo-google-fonts/heebo';
import { DarkTheme, LocaleProvider, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import GlassBackground from '../src/components/GlassBackground';
import { setupNotifications } from '../src/services/reminderService';
import { direction } from '../src/i18n';
import { colors } from '../src/theme';

// Once, when the app starts: show the bedtime reminder even while the app is open
setupNotifications();

// Keep the splash screen up until the Heebo fonts are loaded, so text never jumps font
SplashScreen.preventAutoHideAsync();

// The navigators paint nothing, so the glass background shows through every screen
const transparent = { backgroundColor: 'transparent' };

// The navigation theme paints a background behind every screen too; make it see-through
const glassTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: 'transparent', card: 'transparent' } };

// השורש עוטף הכל ב-AuthProvider, כדי שכל מסך יוכל לקרוא ל-useAuth()
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Heebo_200ExtraLight,
    Heebo_300Light,
    Heebo_400Regular,
    Heebo_500Medium,
    Heebo_600SemiBold,
    Heebo_700Bold,
    Heebo_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  // A font that fails to load falls back to the system font instead of blocking the app
  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <GlassBackground />
      {/* GestureHandlerRootView: required for gestures (dragging the sleep clock's handles).
          direction: 'rtl' in Hebrew flips rows and aligns text to the right for the whole app */}
      <GestureHandlerRootView style={{ flex: 1, direction }}>
        {/* LocaleProvider tells the navigators (tabs, stack animations) about the direction too */}
        <LocaleProvider direction={direction}>
          <ThemeProvider value={glassTheme}>
            <RootNavigator />
          </ThemeProvider>
        </LocaleProvider>
      </GestureHandlerRootView>
      <StatusBar style="light" />
    </AuthProvider>
  );
}

// קומפוננטה נפרדת, כי useAuth עובד רק בתוך AuthProvider, ולא בקומפוננטה שיוצרת אותו
function RootNavigator() {
  const { user, initializing } = useAuth();

  // עד ש-Firebase בודק אם יש חיבור שמור, מציגים ספינר. ככה מסך ההתחברות לא "מהבהב"
  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: transparent }}>
      {/* guard: המסכים בפנים זמינים רק כשהתנאי נכון */}
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
