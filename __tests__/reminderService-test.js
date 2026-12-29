import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { askAlarmPermission, needsAlarmPermission, refreshReminder, turnOffReminder, turnOnReminder } from '../src/services/reminderService';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  getExactAlarmPermissionsAsync: jest.fn(),
  requestExactAlarmPermissionsAsync: jest.fn(),
}));

beforeEach(() => {
  jest.resetAllMocks();
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(console, 'log').mockImplementation(() => {});
  Notifications.setNotificationChannelAsync.mockResolvedValue(null);
  Notifications.getPermissionsAsync.mockResolvedValue({ granted: true });
});

afterEach(() => jest.restoreAllMocks());

// [id, hour, minute] of everything that was scheduled
const scheduled = () =>
  Notifications.scheduleNotificationAsync.mock.calls.map(([{ identifier, trigger }]) => [identifier, trigger.hour, trigger.minute]);

test('the reminder is scheduled every day at the picked time, and saved', async () => {
  expect(await turnOnReminder(1350)).toBe(true);
  expect(scheduled()).toEqual([
    ['bedtime-heads-up', 22, 25],
    ['bedtime-reminder', 22, 30],
  ]);
  const { trigger } = Notifications.scheduleNotificationAsync.mock.calls[1][0];
  expect(trigger).toMatchObject({ type: 'daily', delivery: 'alarmClock' }); // on time on a locked Android phone
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('bedtimeReminder', JSON.stringify({ enabled: true, minutes: 1350 }));
});

test('it still turns on when the channel cannot be created, as in Expo Go', async () => {
  Notifications.setNotificationChannelAsync.mockRejectedValue(new Error('NullPointerException'));
  expect(await turnOnReminder(1350)).toBe(true);
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(2);
});

test('without permission nothing is scheduled', async () => {
  Notifications.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
  expect(await turnOnReminder(1350)).toBe(false);
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});

test('the heads-up of a reminder at midnight is on the evening before', async () => {
  await turnOnReminder(0);
  expect(scheduled()).toEqual([
    ['bedtime-heads-up', 23, 55],
    ['bedtime-reminder', 0, 0],
  ]);
});

test('turning it off cancels both notifications', async () => {
  await turnOffReminder(1350);
  const cancelled = Notifications.cancelScheduledNotificationAsync.mock.calls.map(([id]) => id);
  expect(cancelled.sort()).toEqual(['bedtime-heads-up', 'bedtime-reminder']);
});

test('refreshing schedules only a reminder that is on, and never asks for permission', async () => {
  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ enabled: false, minutes: 1350 }));
  await refreshReminder();
  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ enabled: true, minutes: 1350 }));
  Notifications.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
  await refreshReminder();
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();

  Notifications.getPermissionsAsync.mockResolvedValue({ granted: true });
  await refreshReminder();
  expect(scheduled()).toHaveLength(2);
});

test('exact alarms are asked for only on Android, and only when they are missing', async () => {
  Notifications.getExactAlarmPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
  expect(await needsAlarmPermission()).toBe(true);
  Notifications.getExactAlarmPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
  expect(await needsAlarmPermission()).toBe(false);
  jest.replaceProperty(Platform, 'OS', 'ios');
  Notifications.getExactAlarmPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
  expect(await needsAlarmPermission()).toBe(false);
});

test('after exact alarms are allowed, the reminder is scheduled again', async () => {
  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ enabled: true, minutes: 1350 }));
  Notifications.requestExactAlarmPermissionsAsync.mockResolvedValue({ granted: true });
  expect(await askAlarmPermission()).toBe(true);
  expect(scheduled()).toHaveLength(2);
});
