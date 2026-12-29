import { isRunningInExpoGo } from 'expo';

// Reads sleep from Health Connect, Android's shared place for health data.
// Samsung Health saves its sleep there (also from a Galaxy Watch), and so do other apps.
// Only reading: the app never writes to Health Connect.

const READ_SLEEP = { accessType: 'read', recordType: 'SleepSession' };
// Health Connect's numbers for the kinds of sleep (SleepStageType)
const STAGES = { 0: 'asleep', 1: 'awake', 2: 'asleep', 3: 'awake', 4: 'light', 5: 'deep', 6: 'rem' };

// The package has native code that isn't in Expo Go, so it's loaded with require,
// and only in a build of our own
const healthConnect = () => require('react-native-health-connect');

export const healthApp = isRunningInExpoGo() ? null : 'Health Connect';

const toSample = (part, stage, source) => ({
  start: new Date(part.startTime).getTime(),
  end: new Date(part.endTime).getTime(),
  stage,
  source,
});

const canReadSleep = (granted) =>
  granted.some(({ accessType, recordType }) => accessType === 'read' && recordType === 'SleepSession');
const notAllowed = () => Object.assign(new Error('Reading sleep from Health Connect was not allowed'), { denied: true });

// Shows the permission screen only if it wasn't allowed yet. Returns whether reading sleep is allowed
async function askPermission() {
  const { initialize, requestPermission } = healthConnect();
  if (!(await initialize())) throw new Error('Health Connect is not available on this phone');
  return canReadSleep(await requestPermission([READ_SLEEP]));
}

// Unlike Apple, Android tells the app if you said no. Then this throws, so the switch doesn't turn on.
// `denied` picks the message: after a refusal Android may never show the permission screen again,
// so "try again" wouldn't help and it has to be allowed in the phone's settings
export async function connectHealth() {
  if (await askPermission()) return;
  throw notAllowed();
}

export async function readSleep(from, to) {
  // The permission can be taken back later in the phone's settings. Then this throws with `denied`,
  // so the message says that and not "no sleep found". It only checks and never asks:
  // the Log screen reads by itself, and a permission screen must not pop up there
  const { initialize, getGrantedPermissions, readRecords } = healthConnect();
  if (!(await initialize())) throw new Error('Health Connect is not available on this phone');
  if (!canReadSleep(await getGrantedPermissions())) throw notAllowed();

  const { records } = await readRecords('SleepSession', {
    timeRangeFilter: { operator: 'between', startTime: from.toISOString(), endTime: to.toISOString() },
  });
  return records.flatMap((night) => {
    const source = night.metadata?.dataOrigin ?? 'unknown';
    // Without a watch there may be no stages, only when the sleep started and ended
    if (!night.stages?.length) return [toSample(night, 'asleep', source)];
    return night.stages.map((part) => toSample(part, STAGES[part.stage] ?? 'asleep', source));
  });
}
