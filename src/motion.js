// The app's movement in one place, like theme.js for colors.
// Everything is short and small on purpose: this is an app people open at night.
import { Easing, FadeInDown, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';

export const durations = {
  press: 120, // a button under the finger
  change: 200, // a color or size that changes: a picked chip, the active tab
  enter: 380, // something that appears
  grow: 900, // the sleep ring and the chart bars filling up
  breathe: 3600, // one slow breath of the moon
};

export const easeOut = Easing.out(Easing.cubic);

const STAGGER = 55; // each card starts a little after the one above it
const MAX_STAGGER = 6; // ...but the bottom of a long screen doesn't wait forever

export const enterDelay = (index) => Math.min(index, MAX_STAGGER) * STAGGER;

// Fades in while moving up a few points. index = its place on the screen, from the top.
// ReduceMotion.System: skipped for people who turned on "Reduce Motion" on the phone
export function enter(index = 0) {
  return FadeInDown.duration(durations.enter)
    .delay(enterDelay(index))
    .easing(easeOut)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 12 }] })
    .reduceMotion(ReduceMotion.System);
}

// A deleted card fades out, and then the cards under it slide up into its place
export const leave = FadeOut.duration(durations.change).reduceMotion(ReduceMotion.System);
export const reflow = LinearTransition.duration(300)
  .delay(durations.change)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.System);

// Spread into the style of an Animated component: a new value of these properties fades in
// instead of jumping. transition('backgroundColor', 'borderColor')
export function transition(...properties) {
  return { transitionProperty: properties, transitionDuration: durations.change, transitionTimingFunction: 'ease-out' };
}
