import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import { NavigationBar } from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import { DarkTheme, LocaleProvider, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { enableScreens } from 'react-native-screens';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { GoalProvider } from '../src/context/GoalContext';
import { HealthProvider, useHealth } from '../src/context/HealthContext';
import { LanguageProvider, useLanguage } from '../src/context/LanguageContext';
import GlassBackground from '../src/components/GlassBackground';
import { glassScreenLayout } from '../src/components/GlassScreen';
import { setupNotifications } from '../src/services/reminderService';
import { isDemo } from '../src/demo';
import { direction } from '../src/i18n';
import { colors } from '../src/theme';

// Once, when the app starts: show the bedtime reminder even while the app is open
setupNotifications();

// In a browser react-native-screens is off by default, and then the tabs you left stay visible under the open one.
// (They are see-through, so everything would show at once)
if (isDemo) enableScreens(true);

// Keep the splash screen up until the language and its font are loaded, so text never jumps font
SplashScreen.preventAutoHideAsync();

// The navigators paint nothing. Each stack screen brings its own glass background (see GlassScreen)
const transparent = { backgroundColor: 'transparent' };

// In a built iPhone app the screens decide the color of the clock and icons at the top, not StatusBar.
// In Expo Go it's the other way around, and setting it on the screens shows an error
const statusBarStyle = isRunningInExpoGo() ? undefined : 'light';

// Logging in or out swaps the whole app: the old screen just goes, and the new one's content fades in (see Appear)
const swap = { animation: 'none' };

// Logging a night from the dashboard slides up over it. Swiping down doesn't close it, because that would
// fight with dragging the clock's handles (and lose what she picked). It has a close button instead
const sheet = { presentation: 'modal', gestureEnabled: false };

// The navigation theme paints a background behind every screen too; make it see-through
const glassTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: 'transparent', card: 'transparent' } };

// השורש עוטף הכל ב-AuthProvider, כדי שכל מסך יוכל לקרוא ל-useAuth()
export default function RootLayout() {
  return (
    <LanguageProvider>
      <HealthProvider>
        <GoalProvider>
          <App />
        </GoalProvider>
      </HealthProvider>
    </LanguageProvider>
  );
}

function App() {
  const { language } = useLanguage();

  useEffect(() => {
    if (language) SplashScreen.hideAsync();
  }, [language]);

  if (!language) return null; // the splash screen is still up

  return (
    <AuthProvider>
      <GlassBackground />
      {/* GestureHandlerRootView: required for gestures (dragging the sleep clock's handles).
          direction: 'rtl' in Hebrew flips rows and aligns text to the right for the whole app */}
      {/* dir: the same for a browser, where styles like `end` follow it and not the style */}
      {/* key: a new language builds all the screens again, so every text, font and arrow is updated */}
      <GestureHandlerRootView key={language} style={{ flex: 1, direction: direction() }} {...(isDemo && { dir: direction() })}>
        {/* LocaleProvider tells the navigators (tabs, stack animations) about the direction too */}
        <LocaleProvider direction={direction()}>
          <ThemeProvider value={glassTheme}>
            <RootNavigator />
          </ThemeProvider>
        </LocaleProvider>
      </GestureHandlerRootView>
      <StatusBar style="light" />
      {/* Light back / home / recents buttons on Android. Without it the phone puts a white strip behind them */}
      <NavigationBar style="light" />
    </AuthProvider>
  );
}

// קומפוננטה נפרדת, כי useAuth עובד רק בתוך AuthProvider, ולא בקומפוננטה שיוצרת אותו
function RootNavigator() {
  const { user, mustVerify, initializing } = useAuth();
  const { loading: loadingHealth, needsChoice } = useHealth();

  // עד ש-Firebase בודק אם יש חיבור שמור, מציגים ספינר. ככה מסך ההתחברות לא "מהבהב"
  if (initializing || loadingHealth) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenLayout={glassScreenLayout} screenOptions={{ headerShown: false, contentStyle: transparent, statusBarStyle }}>
      {/* guard: המסכים בפנים זמינים רק כשהתנאי נכון */}
      {/* A new account opens only after the link in the email */}
      <Stack.Protected guard={!!user && mustVerify}>
        <Stack.Screen name="verify-email" options={swap} />
      </Stack.Protected>
      {/* Before the dashboard, once for a new account or phone that has a health app: connect it or not */}
      <Stack.Protected guard={!!user && !mustVerify && needsChoice}>
        <Stack.Screen name="connect-health" options={swap} />
      </Stack.Protected>
      <Stack.Protected guard={!!user && !mustVerify && !needsChoice}>
        <Stack.Screen name="(tabs)" options={swap} />
        <Stack.Screen name="log-night" options={sheet} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="best-times" />
        <Stack.Screen name="night/[id]" />
        {/* The demo has no account and no notifications */}
        <Stack.Protected guard={!isDemo}>
          <Stack.Screen name="delete-account" />
          <Stack.Screen name="reminder" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" options={swap} />
      </Stack.Protected>
    </Stack>
  );
}
