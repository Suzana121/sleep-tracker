export const TAB_BAR_HEIGHT = 64;
const EDGE = 26; // from the bottom of the screen, next to the thin iPhone home line
const GAP = 12; // above Android's own buttons
const AIR = 20; // between the last card and the bar

// `inset` = how much of the bottom the phone uses itself. On Android the app is drawn behind
// the back / home / recent buttons, so the bar has to float above them.
// `space` is the bottom padding of the tab screens, so the last card isn't hidden under the bar
export function tabBarLayout(os, inset) {
  const bottom = os === 'android' ? Math.max(EDGE, inset + GAP) : EDGE;
  return { bottom, space: bottom + TAB_BAR_HEIGHT + AIR };
}
