import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { durations, easeOut } from '../motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// A Pressable that shrinks a little under the finger. Use it for every button and card you can tap.
// `to` = how small: a wide card needs less than a small round button.
// (Its style can't have a transform of its own: the press animation would replace it)
export default function PressableScale({ to = 0.97, style, ...props }) {
  const pressed = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 - pressed.value * (1 - to) }] }));

  return (
    <AnimatedPressable
      style={[style, animated]}
      onPressIn={() => pressed.set(withTiming(1, { duration: durations.press, easing: easeOut }))}
      onPressOut={() => pressed.set(withTiming(0, { duration: durations.change, easing: easeOut }))}
      {...props}
    />
  );
}
