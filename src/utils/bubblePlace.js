// Where an explanation bubble goes next to its icon. A pure function, so it's easy to test.

const LOW = 0.6; // an icon lower than this part of the screen gets its bubble above it
const GAP = 8; // between the icon and the bubble
const EDGE = 60; // stays clear of the clock at the top and the home bar at the bottom

// The icon's top and size and the screen's height -> the style that places the bubble.
// maxHeight: with a very large font the text scrolls instead of leaving the screen
export function bubblePlace(iconTop, iconSize, screenHeight) {
  if (iconTop > screenHeight * LOW) {
    return { bottom: screenHeight - iconTop + GAP, maxHeight: iconTop - GAP - EDGE };
  }
  const top = iconTop + iconSize + GAP;
  return { top, maxHeight: screenHeight - top - EDGE };
}
