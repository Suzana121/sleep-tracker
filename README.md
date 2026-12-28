# Sleep Tracker 🌙

A mobile app for logging your sleep each night: when you went to bed, when you woke up, how well you slept, and what you did the day before (coffee, screens, sport, alcohol, a heavy meal). Over time it shows trends and averages.

Built with **React Native + Expo** and **Firebase**, as a hands-on project for learning React step by step.

## Features

**Working now**
- **Dashboard:** last night's hours (with the change from the night before), quality, bedtime and wake time, plus a 7-day bar chart and weekly average. Tap a day in the chart to see that night above, or tap an empty day to log it. Tap the big card to edit that night. If last night isn't logged yet, the top of the screen asks about it. Short nights are highlighted, and a new user gets an empty state that leads to logging the first night.
- **Log a night:** from its own tab, or as a sheet that opens over the dashboard or a saved night and closes when you save. It has a round 24-hour clock: drag the bed end to bedtime and the alarm end to wake time (they stop at each other), or drag the whole arc to shift the night, in 5-minute steps, plus a quality rating from 😫 to 😄 and tags. Sleep duration is calculated live, including nights that cross midnight, with a warning under 6 hours.
- **History:** a list of every night, newest first, with the average duration and average quality. Pull down to refresh, long-press to delete.
- **Sleep stages:** a night filled in from the phone's health app shows the deep, REM and light sleep that was measured, on the dashboard and in history. Nights logged by hand don't show stages, because they can't be known from the night's length.
- **Time in bed:** the hours run from bedtime to wake time, so the app calls them time in bed and not sleep.
- **Cloud storage:** nights are saved in Cloud Firestore, so they're still there after the app restarts.
- **Insights:** one main finding at the top ("After exercise you wake up more rested"), your usual times on the nights you woke up rested next to your other nights, and for each tag, how you woke up with it and without it. A tag shows up once it has at least 3 nights with it and 3 without.
- **Sleep regularity:** tap its line on the Insights screen to see your average bedtime and wake time over the last 14 days and how far you usually land from them (the standard deviation). It needs at least 7 nights, and describes the times without grading them.
- **Bedtime reminder:** a daily notification with its own screen, opened from the dashboard. It suggests a time half an hour before your usual bedtime, and − / + move it in 15-minute steps. The setting is saved on the phone, and it works in Expo Go, since it's a local notification and not a push notification.
- **Sleep from Apple Health (iPhone):** a button on the Log screen fills in the night, including the sleep stages an Apple Watch measured. You check it and save. The app asks once, before the dashboard, whether to connect it, and a switch in Settings changes that at any time. It only reads, and it needs a build of our own (see below), because Expo Go doesn't include HealthKit.
- **Sleep from Health Connect (Android):** the same button, connect screen and switch on Android. Samsung Health, and a Galaxy Watch through it, shares its sleep with Health Connect once that is turned on in Samsung Health's settings.
- **When to go to sleep:** pick a wake-up time and get bedtimes for 7, 8 or 9 hours of sleep and for your own goal (plus 15 minutes to fall asleep), or see when to set the alarm if you go to bed right now.
- **Your sleep goal:** 8 hours a night until you pick another one in Settings, from 7 to 10 hours in 15-minute steps. The dashboard ring and the bedtime planner follow it. It's saved on the phone.
- **Settings:** the person icon on the dashboard opens your account, your sleep goal, the app's language (it changes right away, without a restart), the health app connection, the phone's notification settings and logging out.
- **Tab navigation** with Expo Router: Dashboard, Log, History, Insights.
- **Accounts:** email and password sign-up and login with Firebase Auth. The session survives app restarts (AsyncStorage persistence), and logged-out users only see the welcome, login and sign-up screens. Forgot your password? The login screen sends a Firebase reset email.
- **English, Hebrew and Russian:** the app follows the phone's language, or the one you pick in Settings, with full right-to-left layout in Hebrew and the three Russian plural forms (1 ночь, 2 ночи, 5 ночей).
- **Private data:** Firestore Security Rules let each user read and write only `users/{their uid}/...`.
- **Tests:** Jest tests cover the sleep, date, dashboard, insights and reminder math, including nights that cross midnight, month and year changes, and a new user with no nights. They also check that every language has the same texts as English.

## Tech stack

| Layer | Technology |
|---|---|
| App | React Native 0.88, React 19, Expo SDK 58 |
| Navigation | Expo Router (file-based routing) |
| Backend | Firebase Auth + Cloud Firestore with Security Rules |
| Icons | `@expo/vector-icons` (Ionicons) |
| Notifications | `expo-notifications` (local daily reminder) |
| Graphics | `react-native-svg` (the sleep clock) |
| Localization | `expo-localization` + `i18n-js`, RTL layout |
| Unit tests | Jest with the `jest-expo` preset |
| Testing on device | Expo Go on Android |

## Architecture

```
React Native app  ⇄  Firebase Auth  ⇄  Cloud Firestore + Security Rules
```

- An `AuthProvider` (React Context) listens to Firebase Auth and exposes the signed-in user through a `useAuth()` hook. The root layout uses Expo Router's `Stack.Protected` to show either the `(auth)` screens or the `(tabs)` screens, so there is no manual redirect code.
- Screens never talk to Firestore directly. All database access goes through one service file, `src/services/sleepService.js` (`addNight`, `getNights`, `updateNight`, `deleteNight`).
- Time and stats math is kept in plain functions (`src/utils/sleepMath.js`, `dateMath.js`, `stats.js`, `insights.js`, `reminder.js`, `bedtimePlan.js`, `regularity.js`, `goal.js`), separate from React, so it's easy to test. The dashboard derives everything from the list of nights with `useMemo`; the weekly chart is built from plain Views, with no chart library.
- Times are stored as **minutes after midnight** (23:00 = 1380) and only formatted for display.
- Colors, text sizes, spacing and corner radius live in one file, `src/theme.js`. Screens and components use `colors.primary` or `spacing.md` instead of writing `'#b9a8ff'` or `12` themselves, so a change there shows up everywhere.

### Data model

Each night is one document under the user's own collection:

```js
// users/{uid}/nights/{nightId}
{
  date: "2026-12-11",      // the night between Dec 11 and 12
  bedMin: 1420,            // 23:40
  wakeMin: 420,            // 07:00
  durationMin: 440,        // 7:20 hours
  quality: 4,              // 1 to 5
  tags: ["coffee", "screens"],
  createdAt: serverTimestamp()
}
```

### Project structure

```
app/                     # Expo Router: every file is a screen
  _layout.js             # AuthProvider + protected routes
  connect-health.js      # Connect the phone's health app (once, before the dashboard)
  settings.js            # Settings
  reminder.js            # Bedtime reminder
  best-times.js          # When to go to sleep
  (auth)/
    welcome.js, login.js, register.js
  (tabs)/
    _layout.js           # tab bar and icons
    index.js             # Dashboard
    log.js               # Log a night
    history.js           # History
    insights.js          # Insights
  log-night.js           # Log a night, as a sheet over the dashboard or a night
src/
  firebase.js            # Firebase app, Firestore and Auth (config from .env.local)
  theme.js               # colors, font sizes, spacing and radius used by every screen
  fonts.js               # Heebo for Hebrew and English, Roboto for Russian
  context/AuthContext.js # AuthProvider + useAuth()
  context/LanguageContext.js  # the picked language, saved on the phone + useLanguage()
  context/GoalContext.js  # the sleep goal, saved on the phone + useGoal()
  context/HealthContext.js  # use the phone's health app or not, saved on the phone + useHealth()
  services/sleepService.js
  services/healthService.ios.js  # reads sleep from Apple Health
  services/healthService.android.js  # reads sleep from Health Connect (Samsung Health)
  services/reminderService.js  # schedules the bedtime notification, saves the setting on the phone
  screens/               # screen components
  components/            # AppText (direction-aware text), TabBarFade, SleepClock, SleepStages, WeekChart, StatTile, QualityPicker, TagChips, SleepCard, TagInsightCard, GoodNightsCard, RegularityCard, ReminderCard
  utils/                 # sleepMath.js, dateMath.js, stats.js, insights.js, regularity.js, goal.js, bedtimePlan.js, reminder.js, dates.js, authErrors.js, tabBar.js
  hooks/useTabBarLayout.js  # where the tab bar floats on this phone, and the room the tab screens leave for it
  i18n/                  # en.js (base language), he.js, ru.js, plural.js (Russian plurals), setup
  data/tags.js           # the single list of tags
__tests__/               # Jest tests for the math in src/utils and the translations (outside app/, so they aren't routes)
firestore.rules          # Security Rules (paste into the Firebase Console)
```

## Getting started

You need [Node.js](https://nodejs.org) (LTS), a Firebase project, and the **Expo Go** app on your phone.

1. Clone and install:

   ```bash
   git clone https://github.com/Suzana121/sleep-tracker.git
   cd sleep-tracker
   npm install
   ```

2. In the [Firebase Console](https://console.firebase.google.com):
   - create a project and add a **Web** app
   - **Authentication** → Sign-in method → enable **Email/Password**
   - create a **Firestore** database, and paste the contents of `firestore.rules` into its **Rules** tab

3. Copy the env template and fill in the values from your Firebase web app config (`.env.local` is ignored by git):

   ```bash
   cp .env.example .env.local
   ```

4. Start the dev server and scan the QR code with Expo Go:

   ```bash
   npx expo start
   ```

   If your phone can't reach your computer on the same Wi-Fi, use `npx expo start --tunnel`.

5. To read sleep from the phone's health app, install a build of our own on an iPhone (needs a Mac with Xcode and CocoaPods):

   ```bash
   npx expo run:ios --device
   ```

   or on an Android phone (needs Android Studio):

   ```bash
   npx expo run:android --device
   ```

6. Run the tests (`npm run test:watch` reruns them on every save):

   ```bash
   npm test
   ```

   GitHub also runs lint and the tests on every pull request and every change to `main` (`.github/workflows/checks.yml`).

## Roadmap

| Block | Topic | Status |
|---|---|---|
| 0 | Setup and first run on a phone | ✅ |
| 1 | First component (`StatTile`): JSX, props, Flexbox | ✅ |
| 2 | Log screen: `useState`, events, conditional rendering | ✅ |
| 3 | Expo Router tabs and history list: `FlatList`, keys | ✅ |
| 4 | Firestore CRUD: async/await, loading and error states | ✅ |
| 5 | Sign-up, login and Security Rules: Context, `useAuth` | ✅ |
| 6 | Dashboard and weekly chart: `useMemo` | ✅ |
| 7 | Bedtime reminder, insights screen, Jest tests | ✅ |
| 8 | Polish, screenshots, README | |
