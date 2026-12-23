import { isRunningInExpoGo } from 'expo';

// Reads sleep from Apple Health. An Apple Watch saves its sleep there by itself.
// Only reading: the app never writes to Apple Health.

const SLEEP = 'HKCategoryTypeIdentifierSleepAnalysis';
// Apple's numbers for the kinds of sleep (HKCategoryValueSleepAnalysis)
const STAGES = { 0: 'inBed', 1: 'asleep', 2: 'awake', 3: 'light', 4: 'deep', 5: 'rem' };

// The HealthKit package has native code that isn't in Expo Go, and even importing it there crashes.
// So it's loaded with require, and only in a build of our own
const healthKit = () => require('@kingstinct/react-native-healthkit');

export const healthApp = !isRunningInExpoGo() && healthKit().isHealthDataAvailable() ? 'Apple Health' : null;

// Shows Apple's permission screen the first time only. Apple doesn't tell the app if you said no:
// it just looks like there is no sleep
export async function connectHealth() {
  await healthKit().requestAuthorization({ toRead: [SLEEP] });
}

export async function readSleep(from, to) {
  await connectHealth();
  const samples = await healthKit().queryCategorySamples(SLEEP, {
    limit: 0, // 0 = all of them
    filter: { date: { startDate: from, endDate: to } },
  });
  return samples.map((sample) => ({
    start: sample.startDate.getTime(),
    end: sample.endDate.getTime(),
    stage: STAGES[sample.value],
    source: sample.sourceRevision?.source?.bundleIdentifier ?? 'unknown',
  }));
}
