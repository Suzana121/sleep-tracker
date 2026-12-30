import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { t } from '../i18n';
import { addMinutes } from '../utils/sleepMath';
import { HEADS_UP, mayStillArrive, toHourMinute } from '../utils/reminder';

// Everything about the bedtime reminder's notification lives here, like sleepService does for Firestore.
// The setting is saved on the phone (AsyncStorage), not in the cloud: a notification belongs to a device.

const STORAGE_KEY = 'bedtimeReminder';
// Fixed ids, so there is only ever one of each
const NOTIFICATION_ID = 'bedtime-reminder';
const HEADS_UP_ID = 'bedtime-heads-up'; // a few minutes before it
const CHANNEL_ID = 'bedtime'; // Android groups notifications in channels the user can control

// Changes to the reminder run one after the other. Otherwise turning it off while it's being scheduled again
// could leave notifications behind for a reminder that looks off
let lastChange = Promise.resolve();
function inOrder(change) {
  const result = lastChange.then(change);
  lastChange = result.catch(() => {}); // a failed change doesn't block the next one
  return result;
}

// Show the reminder even when the app is open. Called once, from the root layout
export function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// { enabled: true, minutes: 1350 }, or null if the reminder was never set on this phone
export async function loadReminder() {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
}

async function saveReminder(settings) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

// Creates the Android channel, or updates its name after the language changes.
// It fails in Expo Go. The reminder still works without it: the library shows it in a
// general channel of its own. In a build of our own the channel is created as usual
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t('reminder.channelName'),
    importance: AndroidImportance.HIGH,
  }).catch((e) => console.log('Reminder channel error:', e));
}

// Asks for permission to show notifications (only the first time). true if allowed.
// On Android 13+ the permission prompt only appears once a channel exists, so the channel comes first
async function ensurePermission() {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// One notification every day. alarmClock: Android treats it like an alarm, so it arrives on time while the
// phone is locked. Only with the "Alarms & reminders" permission (see needsAlarmPermission); iPhone ignores it
async function scheduleDaily(identifier, minutes, content) {
  await Notifications.scheduleNotificationAsync({
    identifier,
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      ...toHourMinute(minutes),
      channelId: CHANNEL_ID,
      delivery: 'alarmClock',
    },
  });
}

async function cancelAll() {
  await Notifications.cancelScheduledNotificationAsync(HEADS_UP_ID);
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
}

async function schedule(minutes) {
  await cancelAll();
  await scheduleDaily(HEADS_UP_ID, addMinutes(minutes, -HEADS_UP), {
    title: t('reminder.headsUpTitle', { m: HEADS_UP }),
    body: t('reminder.headsUpBody'),
  });
  await scheduleDaily(NOTIFICATION_ID, minutes, {
    title: t('reminder.notificationTitle'),
    body: t('reminder.notificationBody'),
  });
}

// true on an Android phone that doesn't let the app set exact alarms yet. Then a locked phone can hold the
// reminder back until the screen is turned on. New Android versions start with this turned off
export async function needsAlarmPermission() {
  if (Platform.OS !== 'android') return false;
  const { granted, canAskAgain } = await Notifications.getExactAlarmPermissionsAsync();
  return !granted && canAskAgain; // canAskAgain is false where it can't be asked for, as in Expo Go
}

// Opens the phone's "Alarms & reminders" screen, and waits until she comes back. true if it was allowed.
// Android doesn't move what is already scheduled to exact alarms, so it's scheduled again
export async function askAlarmPermission() {
  const { granted } = await Notifications.requestExactAlarmPermissionsAsync();
  if (granted) await refreshReminder();
  return granted;
}

// Turn the reminder on (or move it) to `minutes` after midnight, every day.
// Returns false if notifications aren't allowed, and then nothing is scheduled
export function turnOnReminder(minutes) {
  return inOrder(async () => {
    if (!(await ensurePermission())) return false;
    await schedule(minutes);
    await saveReminder({ enabled: true, minutes });
    return true;
  });
}

async function scheduleAgain(saved) {
  if (!saved?.enabled) return;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  await ensureChannel();
  await schedule(saved.minutes);
}

// Schedule a reminder that is on again: after the language changes, and after exact alarms are allowed.
// It never asks for permission by itself
export function refreshReminder() {
  return inOrder(async () => scheduleAgain(await loadReminder()));
}

// The same when the app opens, because an update may have changed how the reminder is scheduled.
// Not while tonight's reminder may still be on its way: then it waits for the next time the app opens
export function refreshReminderOnStart() {
  return inOrder(async () => {
    const saved = await loadReminder();
    const now = new Date();
    if (saved && mayStillArrive(now.getHours() * 60 + now.getMinutes(), saved.minutes)) return;
    await scheduleAgain(saved);
  });
}

// Turn it off, but remember the time for next time
export function turnOffReminder(minutes) {
  return inOrder(async () => {
    await cancelAll();
    await saveReminder({ enabled: false, minutes });
  });
}

// Turn it off and forget the time too, when the account is deleted
export function clearReminder() {
  return inOrder(async () => {
    await cancelAll();
    await AsyncStorage.removeItem(STORAGE_KEY);
  });
}
