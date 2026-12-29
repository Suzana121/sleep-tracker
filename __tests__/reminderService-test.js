import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { turnOnReminder } from '../src/services/reminderService';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
}));

beforeEach(() => {
  jest.resetAllMocks();
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(console, 'log').mockImplementation(() => {});
  Notifications.setNotificationChannelAsync.mockResolvedValue(null);
  Notifications.getPermissionsAsync.mockResolvedValue({ granted: true });
});

afterEach(() => jest.restoreAllMocks());

test('the reminder is scheduled every day at the picked time, and saved', async () => {
  expect(await turnOnReminder(1350)).toBe(true);
  const { trigger } = Notifications.scheduleNotificationAsync.mock.calls[0][0];
  expect(trigger).toMatchObject({ type: 'daily', hour: 22, minute: 30 });
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('bedtimeReminder', JSON.stringify({ enabled: true, minutes: 1350 }));
});

test('it still turns on when the channel cannot be created, as in Expo Go', async () => {
  Notifications.setNotificationChannelAsync.mockRejectedValue(new Error('NullPointerException'));
  expect(await turnOnReminder(1350)).toBe(true);
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
});

test('without permission nothing is scheduled', async () => {
  Notifications.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
  expect(await turnOnReminder(1350)).toBe(false);
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});
