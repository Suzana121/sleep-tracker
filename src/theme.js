// The app's look in one place: colors, text sizes, spacing and corner radius (the fonts are in fonts.js).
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
  tabBarNoBlur: 'rgba(24, 21, 43, 0.95)', // the same on Android, where nothing blurs the cards behind it
  fade: '#000000', // the cards sink into it behind the tab bar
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
  warning: '#ff9a8a', // errors, nights under 6 hours
  success: '#7ff0c4', // good news, a sent reset email

  // Icons: one color for each tag, and the sun for waking up
  tagCoffee: '#ffb39a',
  tagScreens: '#a9c4ff',
  tagSport: '#7ff0c4',
  tagAlcohol: '#f7a8c8',
  tagHeavyMeal: '#f6dfa8',
  tagStress: '#ff9f9f',
  tagNap: '#ffd08a',
  tagWindDown: '#c9b8ff',
  tagUnwell: '#8fdcec',
  sun: '#f6dfa8',
  highlightCard: 'rgba(124, 92, 255, 0.24)', // the card on the dashboard that asks about last night
  highlightBorder: 'rgba(169, 152, 255, 0.5)',

  // The battery that shows how rested you woke up, from exhausted (coral) through the app's lavender to wide awake (mint)
  quality1: '#ff9a8a',
  quality2: '#f7a8c8',
  quality3: '#c9b8ff',
  quality4: '#a9c4ff',
  quality5: '#7ff0c4',

  // Sleep stages (REM uses primary)
  deepSleep: '#6b55ff',
  lightSleep: 'rgba(201, 184, 255, 0.45)',

  // The round sleep clock on the Log screen
  clockDial: 'rgba(255, 255, 255, 0.04)',
  clockTick: 'rgba(255, 255, 255, 0.2)', // the small ticks between the hours
  clockArc: '#8f7bff',
  clockArcActive: '#a998ff', // while the whole arc is dragged
  clockArcGray: '#6b6878', // a night that isn't logged yet
  clockArcGrayActive: '#7d7a8b',
  clockArcEdge: '#ffffff',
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
  lead: 16, // the welcome text, card titles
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
  card: 24, // cards, tiles and inputs
  large: 28, // big cards, tag chips and round buttons
  pill: 999, // buttons and the tab bar
};
