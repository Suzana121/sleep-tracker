import { Platform, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Animated from 'react-native-reanimated';
import Text from '../../src/components/AppText';
import TabBarFade from '../../src/components/TabBarFade';
import { useAuth } from '../../src/context/AuthContext';
import { useTabBarLayout } from '../../src/hooks/useTabBarLayout';
import { t } from '../../src/i18n';
import { transition } from '../../src/motion';
import { TAB_BAR_FADE, TAB_BAR_HEIGHT } from '../../src/utils/tabBar';
import { colors, radius } from '../../src/theme';

const SIDE = 18; // between the bar and the sides of the screen
const BAR_RADIUS = radius.large;
const GAP = 6; // between the open tab's background and the bar
const BORDER = 1; // things inside the bar are placed from the inner side of its border

// The tab bar's background: a real blur of what scrolls under it on iOS.
// On Android expo-blur shows a see-through color instead unless it gets a blur target,
// so the bar is almost solid there. Otherwise the text of the cards behind it mixes with the tab names.
// Behind it, the fade is as wide as the screen and goes down to its bottom edge
function GlassTabBackground({ bottom }) {
  return (
    <>
      <TabBarFade style={{ top: -TAB_BAR_FADE, bottom: -bottom - BORDER, left: -SIDE - BORDER, right: -SIDE - BORDER }} />
      <View style={[StyleSheet.absoluteFill, styles.glass]}>
        <BlurView intensity={40} tint="systemUltraThinMaterialDark" style={StyleSheet.absoluteFill} />
      </View>
    </>
  );
}

// Outline when it's another tab, filled and slightly bigger when it's the open one
function TabIcon({ name, color, focused }) {
  return (
    <Animated.View style={[transition('transform'), { transform: [{ scale: focused ? 1.12 : 1 }] }]}>
      <Ionicons name={focused ? name : `${name}-outline`} color={color} size={22} />
    </Animated.View>
  );
}

// Grows with the phone's text size only a little: there is room for four names next to each other
function TabLabel({ color, children }) {
  return <Text style={[styles.label, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>{children}</Text>;
}

export default function TabsLayout() {
  const { user } = useAuth();
  const { bottom } = useTabBarLayout();

  // רגע אחרי התנתקות user כבר null, אבל הטאבים עוד לא הוסרו.
  // בלי השורה הזו המסכים היו מנסים לקרוא user.uid ונופלים
  if (!user) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none', // the tabs are see-through, so a cross-fade would show both at once
        sceneStyle: { backgroundColor: 'transparent' }, // the glass background shows through
        // A floating pill above the bottom edge, like the newer iOS tab bars
        tabBarStyle: [styles.bar, { bottom }],
        tabBarBackground: () => <GlassTabBackground bottom={bottom} />,
        tabBarItemStyle: styles.item,
        tabBarIconStyle: styles.icon,
        tabBarLabel: (props) => <TabLabel {...props} />,
        tabBarActiveTintColor: colors.highlight,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarActiveBackgroundColor: colors.cardRaised,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.dashboard'),
          // פונקציה שמקבלת צבע וגודל מהטאב, ומחזירה אייקון
          tabBarIcon: (props) => <TabIcon name="moon" {...props} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: t('tabs.log'),
          tabBarIcon: (props) => <TabIcon name="add-circle" {...props} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t('tabs.history'),
          tabBarIcon: (props) => <TabIcon name="calendar" {...props} />,
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: t('tabs.insights'),
          tabBarIcon: (props) => <TabIcon name="bulb" {...props} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    marginHorizontal: SIDE,
    height: TAB_BAR_HEIGHT,
    paddingBottom: 0,
    paddingHorizontal: GAP - 2, // the tabs add 2 of their own
    borderRadius: BAR_RADIUS,
    borderTopWidth: BORDER,
    borderWidth: BORDER,
    borderColor: colors.border,
    borderTopColor: colors.border,
    backgroundColor: 'transparent',
    elevation: 0,
  },
  glass: { borderRadius: BAR_RADIUS, overflow: 'hidden', backgroundColor: Platform.OS === 'android' ? colors.tabBarNoBlur : colors.tabBar },
  // The same space around the open tab on every side, and corners that follow the bar's
  item: { height: TAB_BAR_HEIGHT - 2 * (BORDER + GAP), marginTop: GAP, marginHorizontal: 2, borderRadius: BAR_RADIUS - GAP, overflow: 'hidden' },
  // Lower than the default 28, so the whole name fits under it
  icon: { height: 24, marginTop: 1 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '500', textAlign: 'center' },
});
