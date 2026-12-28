import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tabBarLayout } from '../utils/tabBar';

// Where the floating tab bar sits on this phone, and how much room it takes
export function useTabBarLayout() {
  const { bottom } = useSafeAreaInsets();
  return tabBarLayout(Platform.OS, bottom);
}
