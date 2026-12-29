import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { t } from '../i18n';
import { toHourMinute } from '../utils/reminder';

// Everything about the bedtime reminder's notification lives here, like sleepService does for Firestore.
// The setting is saved on the phone (AsyncStorage), not in the cloud: a notification belongs to a device.

const STORAGE_KEY = 'bedtimeReminder';
const NOTIFICATION_ID = 'bedtime-reminder'; // a fixed id, so there is only ever one reminder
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

// Turn the reminder on (or move it) to `minutes` after midnight, every day.
// Returns false if notifications aren't allowed, and then nothing is scheduled
export async function turnOnReminder(minutes) {
  if (!(await ensurePermission())) return false;
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: { title: t('reminder.notificationTitle'), body: t('reminder.notificationBody') },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      ...toHourMinute(minutes),
      channelId: CHANNEL_ID,
    },
  });
  await saveReminder({ enabled: true, minutes });
  return true;
}

// After the language changes: schedule the reminder again, so its text is in the new language
export async function refreshReminder() {
  const saved = await loadReminder();
  if (saved?.enabled) await turnOnReminder(saved.minutes);
}

// Turn it off, but remember the time for next time
export async function turnOffReminder(minutes) {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  await saveReminder({ enabled: false, minutes });
}

// Turn it off and forget the time too, when the account is deleted
export async function clearReminder() {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  await AsyncStorage.removeItem(STORAGE_KEY);
}
