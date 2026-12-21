# Sleep Tracker 🌙

A mobile app for logging your sleep each night: when you went to bed, when you woke up, how well you slept, and what you did the day before (coffee, screens, sport, alcohol, a heavy meal). Over time it shows trends and averages.

Built with **React Native + Expo** and **Firebase**, as a hands-on project for learning React step by step.

## Features

**Working now**
- **Log a night:** bedtime and wake time in 15-minute steps, a 1–5 quality rating, and tags. Sleep duration is calculated live, including nights that cross midnight, with a warning under 6 hours.
- **History:** a list of every night, newest first, with the average duration and average quality. Pull down to refresh, long-press to delete.
- **Cloud storage:** nights are saved in Cloud Firestore, so they're still there after the app restarts.
- **Tab navigation** with Expo Router: Dashboard, Log, History.

**In progress**
- Email and password sign-up and login (Firebase Auth), with each user's data protected by Firestore Security Rules
- A real dashboard with a 7-day bar chart
- A daily bedtime reminder and an insights screen ("on nights with coffee after 16:00 you slept 42 minutes less")
- Unit tests for the sleep calculations (Jest)

## Tech stack

| Layer | Technology |
|---|---|
| App | React Native 0.88, React 19, Expo SDK 58 |
| Navigation | Expo Router (file-based routing) |
| Backend | Firebase: Cloud Firestore (Auth coming next) |
| Icons | `@expo/vector-icons` (Ionicons) |
| Testing on device | Expo Go on Android |

## Architecture

```
React Native app  ⇄  Firebase Auth  ⇄  Cloud Firestore + Security Rules
```

- Screens never talk to Firestore directly. All database access goes through one service file, `src/services/sleepService.js` (`addNight`, `getNights`, `updateNight`, `deleteNight`).
- Time math is kept in plain functions in `src/utils/sleepMath.js`, separate from React, so it's easy to test.
- Times are stored as **minutes after midnight** (23:00 = 1380) and only formatted for display.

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
  _layout.js             # root stack + status bar
  (tabs)/
    _layout.js           # tab bar and icons
    index.js             # Dashboard
    log.js               # Log a night
    history.js           # History
src/
  firebase.js            # Firebase initialization (config from .env.local)
  config.js
  services/sleepService.js
  screens/               # screen components
  components/            # StatTile, TimeStepper, QualityPicker, TagChips, SleepCard
  utils/                 # sleepMath.js, dates.js
  data/tags.js           # the single list of tags
```

## Getting started

You need [Node.js](https://nodejs.org) (LTS), a Firebase project, and the **Expo Go** app on your phone.

1. Clone and install:

   ```bash
   git clone https://github.com/Suzana121/sleep-tracker.git
   cd sleep-tracker
   npm install
   ```

2. In the [Firebase Console](https://console.firebase.google.com), create a project, add a **Web** app, and create a **Firestore** database.

3. Create a `.env.local` file in the project root with the values from your Firebase web app config (this file is ignored by git):

   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   EXPO_PUBLIC_FIREBASE_APP_ID=
   ```

4. Start the dev server and scan the QR code with Expo Go:

   ```bash
   npx expo start
   ```

   If your phone can't reach your computer on the same Wi-Fi, use `npx expo start --tunnel`.

## Roadmap

| Block | Topic | Status |
|---|---|---|
| 0 | Setup and first run on a phone | ✅ |
| 1 | First component (`StatTile`): JSX, props, Flexbox | ✅ |
| 2 | Log screen: `useState`, events, conditional rendering | ✅ |
| 3 | Expo Router tabs and history list: `FlatList`, keys | ✅ |
| 4 | Firestore CRUD: async/await, loading and error states | ✅ |
| 5 | Sign-up, login and Security Rules: Context, `useAuth` | ⏳ |
| 6 | Dashboard and weekly chart: `useMemo` | |
| 7 | Bedtime reminder, insights screen, Jest tests | |
| 8 | Polish, screenshots, README | |
