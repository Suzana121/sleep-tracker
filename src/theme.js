// The app's look in one place: colors, fonts, text sizes, spacing and corner radius.
// Screens and components import from here instead of writing '#c9b8ff' or 14
// themselves, so changing a value here changes it everywhere.
//
//   import { colors, fontSizes, spacing, radius } from '../theme';
//   title: { color: colors.text, fontSize: fontSizes.title, marginBottom: spacing.sm }
//
// The look is "glass": a near-black night sky with soft colored glows (GlassBackground),
// and see-through cards with a thin light outline floating on top of it.

export const colors = {
  // Backgrounds
  background: '#06050d', // the night sky behind the glows
  glowViolet: '#7c5cff', // the soft glows painted by GlassBackground
  glowBlue: '#2a63ff',
  glowPink: '#e056c4',
  card: 'rgba(255, 255, 255, 0.07)', // glass: tiles, cards, inputs, chips
  cardRaised: 'rgba(255, 255, 255, 0.12)', // buttons inside a card, the clock's track
  border: 'rgba(255, 255, 255, 0.14)', // the thin outline of every glass card
  sheet: '#17142b', // solid, for things that float over the screen (the calendar)
  tabBar: 'rgba(30, 26, 52, 0.55)', // under the tab bar's blur
  overlay: 'rgba(4, 3, 10, 0.72)', // dims the screen behind a modal

  // Text, from brightest to faintest
  text: '#f4f2ff',
  textMuted: 'rgba(244, 242, 255, 0.68)', // labels and secondary text
  textFaint: 'rgba(244, 242, 255, 0.52)', // hints, legends, notes
  placeholder: 'rgba(244, 242, 255, 0.38)',
  textDisabled: 'rgba(244, 242, 255, 0.22)', // days in the future

  // Brand colors
  primary: '#c9b8ff', // lavender: links, chart bars, spinners, selected chips
  onPrimary: '#0b0a18', // text on a lavender background
  accent: '#f4f2ff', // the main button is almost white, like iOS
  onAccent: '#0b0a18', // text on the main button
  highlight: '#ffffff', // today, the active tab, the selected quality
  ringStart: '#8f7bff', // the sleep ring's gradient, from violet...
  ringEnd: '#ff7ad9', // ...to pink

  // Meaning
  warning: '#ff9a8a', // errors, nights under 6 hours, less sleep
  success: '#7ff0c4', // good news, more sleep, a sent reset email

  // Sleep stages (REM uses primary)
  deepSleep: '#6b55ff',
  lightSleep: 'rgba(201, 184, 255, 0.45)',

  // The round sleep clock on the Log screen
  clockDial: 'rgba(255, 255, 255, 0.04)',
  clockTick: 'rgba(255, 255, 255, 0.2)', // the small ticks between the hours
  clockArc: '#8f7bff',
  clockArcActive: '#a998ff', // while the whole arc is dragged
  clockArcEdge: '#ffffff',
  white: '#ffffff', // the bed and alarm icons on the arc
  whiteFaint: '#ffffff33', // behind a handle while it is dragged
};

// Heebo, a clean Hebrew and Latin font, in the weights the app uses.
// AppText picks the right one from fontWeight, so styles keep writing fontWeight: '700'.
// (On Android a custom font ignores fontWeight, so each weight is its own font file.)
export const fonts = {
  200: 'Heebo_200ExtraLight', // the big thin numbers
  300: 'Heebo_300Light',
  400: 'Heebo_400Regular',
  500: 'Heebo_500Medium',
  600: 'Heebo_600SemiBold',
  700: 'Heebo_700Bold',
  800: 'Heebo_800ExtraBold',
};

// Text sizes that repeat across the app. One-off display sizes
// (the big numbers on the dashboard, for example) stay where they are used.
export const fontSizes = {
  caption: 12, // legends and hints
  small: 13, // tile labels, notes
  body: 14,
  bodyLarge: 15,
  lead: 16, // the welcome text, the greeting
  heading: 17, // section titles and main buttons
  title: 32, // the title at the top of a screen
};

// Space between and inside things: padding, margin and gap
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

// How much room the floating tab bar takes at the bottom (64 high, 26 from the edge, plus air).
// Tab screens use it as their bottom padding, so the last card isn't hidden under the bar
export const TAB_BAR_SPACE = 110;

export const radius = {
  small: 6, // chart bars and the sleep-stage bar
  card: 24, // cards, tiles and inputs
  large: 28, // big cards, tag chips and round buttons
  pill: 999, // buttons and the tab bar
};
