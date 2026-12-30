@AGENTS.md

# Sleep Tracker

A mobile app (Expo, iPhone and Android) for logging each night's sleep: times, quality and tags, by hand or from the phone's health app. It shows trends, insights and a bedtime reminder, in Hebrew, English and Russian.

## Commands

The project uses npm and plain JavaScript. There is no `tsconfig.json`, so skip the typecheck that AGENTS.md mentions.

```bash
npm ci                    # install the exact versions from package-lock.json
npm run lint              # lint
npm test                  # all tests
npx jest goal             # only the test files whose name matches
npm test -- --coverage    # tests with the coverage minimum, same as on GitHub
```

GitHub runs lint and the tests with coverage on every pull request (`.github/workflows/checks.yml`).

## Folders

- `app/` – Expo Router routes (here, not in `src/app/`). Most files only re-export a screen from `src/screens/`
- `src/screens/` – the screens themselves
- `src/components/` – shared UI pieces
- `src/context/` – app-wide state: signed-in user, language, sleep goal, health app connection
- `src/services/` – everything outside the app: Firestore, health apps, notifications
- `src/utils/` – plain functions for the sleep, date and stats math, with no React
- `src/i18n/` – texts: `en.js` is the base, plus `he.js` and `ru.js`
- `src/data/` – fixed lists: tags and quality levels
- `src/theme.js`, `src/fonts.js`, `src/motion.js` – colors, sizes, fonts and animations
- `__tests__/` – Jest tests, named `<file>-test.js`
- `firestore.rules` – database security rules. Changing the file does nothing until it is pasted into the Firebase Console

## How data moves

- **Nights:** screen → `src/services/sleepService.js` → Firestore `users/{uid}/nights/{date}`. The date is the document id, so saving a date again replaces that night.
- **Reading:** a screen loads the nights with `getNights`, and `src/utils/` calculates everything shown from that list.
- **Health apps:** `healthService.ios.js` (Apple Health) or `healthService.android.js` (Health Connect) → `src/utils/healthNight.js` → the Log screen, where the user checks and saves. Read only.
- **Web = a demo only:** `src/demo.js` has `isDemo`. The `.web.js` files next to `sleepService.js`, `AuthContext.js` and `reminderService.js` replace Firebase and notifications with nights kept in memory (`src/data/demoNights.js`). A function added to one of those files is added to its `.web.js` too.
- **On the phone only (AsyncStorage):** language, sleep goal, reminder and health app choice.

## Rules for this project

- Screens never import Firestore. All database access goes through `sleepService.js`.
- Times are minutes after midnight (23:00 = 1380). Format them only for display. A night can cross midnight.
- Put calculations in `src/utils/` with a test, not inside a component.
- Every text goes through `t()` and is added to `en.js`, `he.js` and `ru.js` together. A test compares the languages.
- Use `AppText`, not `Text`: it handles alignment and fonts. Check layouts in Hebrew (right to left) too.
- Take colors, sizes and spacing from `src/theme.js`.
- Firebase keys live in `.env.local`. Never write, move or delete that file. A new variable's name goes into `.env.example`, without a value.
- `EXPO_PUBLIC_` values are built into the app and anyone can read them, so never put a real secret in one.
- Health apps do not work in Expo Go. They need a build of our own (see README).
