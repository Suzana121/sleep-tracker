export const TAB_BAR_HEIGHT = 64;
const EDGE = 26; // from the bottom of the screen, next to the thin iPhone home line
const GAP = 12; // above Android's own buttons
export const TAB_BAR_FADE = 32; // the black fade starts this much above the bar, and the last card stops there

// `inset` = how much of the bottom the phone uses itself. On Android the app is drawn behind
// the back / home / recent buttons, so the bar has to float above them.
// `space` is the bottom padding of the tab screens, so the last card isn't hidden under the bar
export function tabBarLayout(os, inset) {
  const bottom = os === 'android' ? Math.max(EDGE, inset + GAP) : EDGE;
  return { bottom, space: bottom + TAB_BAR_HEIGHT + TAB_BAR_FADE };
}
