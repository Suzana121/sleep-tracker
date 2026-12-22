import { ActivityIndicator, View } from 'react-native';
import { LocaleProvider, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { setupNotifications } from '../src/services/reminderService';
import { direction } from '../src/i18n';
import { colors } from '../src/theme';

// Once, when the app starts: show the bedtime reminder even while the app is open
setupNotifications();

// השורש עוטף הכל ב-AuthProvider, כדי שכל מסך יוכל לקרוא ל-useAuth()
export default function RootLayout() {
  return (
    <AuthProvider>
      {/* GestureHandlerRootView: required for gestures (dragging the sleep clock's handles).
          direction: 'rtl' in Hebrew flips rows and aligns text to the right for the whole app */}
      <GestureHandlerRootView style={{ flex: 1, direction }}>
        {/* LocaleProvider tells the navigators (tabs, stack animations) about the direction too */}
        <LocaleProvider direction={direction}>
          <RootNavigator />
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
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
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
