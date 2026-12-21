import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';

export default function TabsLayout() {
  const { user } = useAuth();

  // רגע אחרי התנתקות user כבר null, אבל הטאבים עוד לא הוסרו.
  // בלי השורה הזו המסכים היו מנסים לקרוא user.uid ונופלים
  if (!user) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: '#14112a' }, // רקע כהה לכל המסכים
        tabBarStyle: { backgroundColor: '#0d0b1e', borderTopColor: '#352d63' },
        tabBarActiveTintColor: '#ffe9b8',
        tabBarInactiveTintColor: '#b3aad6',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'דשבורד',
          // פונקציה שמקבלת צבע וגודל מהטאב, ומחזירה אייקון
          tabBarIcon: ({ color, size }) => <Ionicons name="moon" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: 'רישום',
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'היסטוריה',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}