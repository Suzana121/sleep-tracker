import { useState } from 'react';
import Animated from 'react-native-reanimated';
import { enter } from '../motion';

// Wraps anything that should appear softly: <Appear index={2}>...</Appear>
// It plays once, when it's added to the screen. To play it again when a value changes, pass key={value}
export default function Appear({ index = 0, ...props }) {
  // Built once: only the first render matters, and the Log screen renders on every drag step
  const [entering] = useState(() => enter(index));
  return <Animated.View entering={entering} {...props} />;
}
