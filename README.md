# Nosomnia

A mobile app for people who want to log their nights and see what helps them wake up rested.

I used to write down in a notebook when I went to bed and when I got up, because I wanted to put my sleep hours in order. How I sleep affects my whole day. Later I moved to an app on my phone, but it wasn't convenient. When I wanted to learn more React, this was the app I chose to build.

## What it does

- **Log a night:** drag the two ends of a round 24-hour clock to set bedtime and wake time, rate how rested you woke up by sliding a battery, and tag the day before (coffee, screens, exercise, a stressful day, a nap and more).
- **Dashboard and history:** last night next to your sleep goal, a chart of the last 7 days, and every saved night, which you can open, edit or delete.
- **Insights:** compares how you woke up on nights with and without each tag, and shows your usual times on the nights you woke up rested.
- **Import from the phone:** once connected, the log screen fills in a new night by itself from Apple Health or Health Connect (Android's shared store for health data), with sleep stages if a device measured them. The app only reads this data.
- **Bedtime help:** a daily reminder, and suggested bedtimes for the hour you need to wake up.
- **Three languages:** English, Hebrew with a full right-to-left layout, and Russian.

## How it is built

| Technology | Its job |
|---|---|
| React Native 0.88, React 19, Expo SDK 58 | The app, for iPhone and Android |
| Expo Router | Navigation: each file in `app/` is a screen |
| Firebase Auth | Sign-up with a link to confirm the email, login and password reset |
| Cloud Firestore | Stores the nights. Its Security Rules give each user access only to their own data |
| AsyncStorage | Keeps the login and settings on the phone |
| `react-native-svg`, Reanimated | The sleep clock and the animations |
| Jest, GitHub Actions | Tests and lint on every pull request |

```mermaid
flowchart LR
  Health["Apple Health / Health Connect"] -->|read only| Form["Log screen"]
  Form -->|save| Service["sleepService.js"]
  Service <--> DB[("Firestore")]
  Service --> Math["Plain functions in src/utils"]
  Math --> Screens["Dashboard, History, Insights"]
```

Screens don't call Firestore directly: all access goes through `src/services/sleepService.js`. The calculations are plain functions without React, so they are easy to test.

## Run it

You need:

- [Node.js](https://nodejs.org) 22.13+, 24.3+ or 26+
- A free [Firebase](https://console.firebase.google.com) project
- The [Expo Go](https://expo.dev/go) app on your phone, in a version that supports SDK 58

1. Get the code and install the packages:

   ```bash
   git clone https://github.com/Suzana121/sleep-tracker.git
   cd sleep-tracker
   npm install
   ```

2. In the Firebase Console, add a **Web** app to your project, turn on **Email/Password** sign-in under Authentication, and create a **Firestore** database. Paste the contents of `firestore.rules` into its **Rules** tab. Under Authentication > Settings > **Password policy**, require at least 10 characters and a number, like the sign-up form does.

3. Create your settings file:

   ```bash
   cp .env.example .env.local
   ```

   Fill in the six `EXPO_PUBLIC_FIREBASE_...` values from Project settings > Your apps in the Firebase Console.

4. Start the app and scan the QR code with your phone:

   ```bash
   npx expo start
   ```

Expo Go can't read Apple Health or Health Connect. For that, install a full build on a connected phone with `npx expo run:ios --device` (needs a Mac with Xcode) or `npx expo run:android --device` (needs Android Studio, and Android 8 or newer).

### Share a test version for Android

[EAS Build](https://docs.expo.dev/build/introduction/) builds an APK in the cloud and gives a link that installs it on any phone with Android 8 or newer. It needs a free Expo account. In a fork, first delete `owner` and `extra.eas.projectId` from `app.json` if they are there.

```bash
npx eas-cli@latest login
npx eas-cli@latest init                                          # once: links the project and saves its ID in app.json
npx eas-cli@latest env:push preview --path .env.local            # once: copies the Firebase values to EAS
npx eas-cli@latest build --platform android --profile preview
```

`.env.local` itself is not uploaded with the code, so after changing a value run `env:push` again and make a new build.

### The web demo

The browser version is a demo of the app: it opens on the dashboard with 30 made-up nights, needs no account or Firebase, and starts over when the page is refreshed. Reminders and health import work only on a phone, so it hides them.

```bash
npm run web          # while developing
npm run build:demo   # static files in dist/
```

## Tests

```bash
npm test
```

The tests cover the calculations: nights that cross midnight, month and year changes, averages, insights, reminder times and imported health data. They also check that all three languages have the same texts. There are no automated tests for the screens.

## Decisions and challenges

- **Averaging bedtimes across midnight.** The plain average of 23:30 and 00:30 is noon. The app places times on a circle, like on a clock, and averages the angles, so the answer is 00:00.
- **Showing only what is known.** An early version estimated sleep stages from the length of the night, and planned bedtimes around 90-minute sleep cycles. I removed both: stages can't be known from length alone, and real cycles differ between people and nights. Now stages appear only when a device measured them, and the hours are called "time in bed".
- **Two devices, one night.** A watch and a phone can both record the same night, and mixing them would count sleep twice. The app picks one source: first one that measured stages, then the one with the longest sleep.

Built with Claude Code as a coding assistant.

## License

[MIT](LICENSE)
