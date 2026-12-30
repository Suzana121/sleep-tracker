import Animated, { useReducedMotion } from 'react-native-reanimated';
import { durations, enterDelay } from '../motion';

const keyframes = { from: { opacity: 0, transform: [{ translateY: 12 }] }, to: { opacity: 1, transform: [{ translateY: 0 }] } };

// The same movement as Appear.js, as a CSS animation. In a browser, Reanimated's `entering` can stop
// before it starts and leave the content hidden, and then the dashboard was empty when the page opened
export default function Appear({ index = 0, style, ...props }) {
  const still = useReducedMotion();
  const animation = {
    animationName: keyframes,
    animationDuration: durations.enter,
    animationDelay: enterDelay(index),
    animationTimingFunction: 'ease-out',
    animationFillMode: 'backwards',
  };
  return <Animated.View style={[style, still ? null : animation]} {...props} />;
}
