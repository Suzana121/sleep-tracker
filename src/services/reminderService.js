import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { t } from '../i18n';
import { addMinutes } from '../utils/sleepMath';
import { HEADS_UP, toHourMinute } from '../utils/reminder';

// Everything about the bedtime reminder's notification lives here, like sleepService does for Firestore.
// The setting is saved on the phone (AsyncStorage), not in the cloud: a notification belongs to a device.

const STORAGE_KEY = 'bedtimeReminder';
// Fixed ids, so there is only ever one of each
const NOTIFICATION_ID = 'bedtime-reminder';
const HEADS_UP_ID = 'bedtime-heads-up'; // a few minutes before it
const CHANNEL_ID = 'bedtime'; // Android groups notifications in channels the user can control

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

// Asks for permission to show notifications (only the first time). true if allowed.
// On Android 13+ the permission prompt only appears once a channel exists, so the channel comes first
async function ensurePermission() {
  if (Platform.OS === 'android') {
    // Creating the channel fails in Expo Go. The reminder still works without it: the library shows it in a
    // general channel of its own. In a build of our own the channel is created as usual
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: t('reminder.channelName'),
      importance: AndroidImportance.HIGH,
    }).catch((e) => console.log('Reminder channel error:', e));
  }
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
export async function turnOnReminder(minutes) {
  if (!(await ensurePermission())) return false;
  await schedule(minutes);
  await saveReminder({ enabled: true, minutes });
  return true;
}

// Schedule a reminder that is on again: when the app opens (an update may have changed how it's scheduled),
// after the language changes, and after exact alarms are allowed. It never asks for permission by itself
export async function refreshReminder() {
  const saved = await loadReminder();
  if (!saved?.enabled) return;
  const { granted } = await Notifications.getPermissionsAsync();
  if (granted) await schedule(saved.minutes);
}

// Turn it off, but remember the time for next time
export async function turnOffReminder(minutes) {
  await cancelAll();
  await saveReminder({ enabled: false, minutes });
}

// Turn it off and forget the time too, when the account is deleted
export async function clearReminder() {
  await cancelAll();
  await AsyncStorage.removeItem(STORAGE_KEY);
}
