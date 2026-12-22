// The app's look in one place: colors, text sizes, spacing and corner radius.
// Screens and components import from here instead of writing '#b9a8ff' or 14
// themselves, so changing a value here changes it everywhere.
//
//   import { colors, fontSizes, spacing, radius } from '../theme';
//   title: { color: colors.text, fontSize: fontSizes.title, marginBottom: spacing.sm }

export const colors = {
  // Backgrounds, from darkest to lightest
  tabBar: '#0d0b1e',
  background: '#14112a', // behind every screen
  card: '#1f1a3d', // tiles, cards, inputs, chips
  cardRaised: '#2a2350', // buttons inside a card, the clock's track
  border: '#352d63', // card and input borders, empty chart bars
  overlay: 'rgba(8, 6, 20, 0.7)', // dims the screen behind a modal

  // Text, from brightest to faintest
  text: '#efeaff',
  textMuted: '#b3aad6', // labels and secondary text
  textFaint: '#8f86b8', // hints, legends, notes
  placeholder: '#6f6799',
  textDisabled: '#4a4370', // days in the future

  // Brand colors
  primary: '#b9a8ff', // lavender: sleep durations, links, chart bars, spinners
  onPrimary: '#14112a', // text on a lavender background
  accent: '#ff7a59', // coral: main buttons and the selected day
  onAccent: '#1a0d08', // text on a coral button
  highlight: '#ffe9b8', // moon yellow: today, the quality rating, the active tab

  // Meaning
  warning: '#ff7a59', // errors, nights under 6 hours, log out
  success: '#7be0b5', // good news, like a sent reset email

  // Sleep stages (REM uses primary, light uses highlight)
  deepSleep: '#5b47d6',

  // The round sleep clock on the Log screen
  clockDial: '#1a1633',
  clockTick: '#463d70', // the small ticks between the hours
  clockArc: '#7f6df2',
  clockArcActive: '#9a8cff', // while the whole arc is dragged
  clockArcEdge: '#e6e0ff',
  white: '#ffffff', // the bed and alarm icons on the arc
  whiteFaint: '#ffffff33', // behind a handle while it is dragged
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

export const radius = {
  small: 6, // chart bars and the sleep-stage bar
  card: 16, // cards, tiles, buttons, inputs
  large: 20, // tag chips, round buttons and the calendar
};
