import { View } from 'react-native';
import GlassBackground from './GlassBackground';

// Gives a stack screen its own night sky, so it covers the screen it slides over.
// Without it the screens are see-through, and the old one shows under the new one while it moves.
// It looks the same as the background of the root layout, so nothing jumps when the slide ends
export default function GlassScreen({ children }) {
  return (
    <View style={{ flex: 1 }}>
      <GlassBackground />
      {children}
    </View>
  );
}

// For a Stack: <Stack screenLayout={glassScreenLayout}>
export const glassScreenLayout = ({ children }) => <GlassScreen>{children}</GlassScreen>;
