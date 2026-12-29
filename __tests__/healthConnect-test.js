import { getGrantedPermissions, requestPermission, initialize, readRecords } from 'react-native-health-connect';
import { connectHealth, readSleep } from '../src/services/healthService.android';

jest.mock('expo', () => ({ isRunningInExpoGo: () => false }));
jest.mock('react-native-health-connect', () => ({
  initialize: jest.fn(),
  requestPermission: jest.fn(),
  getGrantedPermissions: jest.fn(),
  readRecords: jest.fn(),
}));

const allowed = [{ accessType: 'read', recordType: 'SleepSession' }];
const from = new Date('2026-12-21T12:00:00Z');
const to = new Date('2026-12-23T00:00:00Z');

beforeEach(() => {
  jest.resetAllMocks();
  initialize.mockResolvedValue(true);
});

test('connecting works when reading sleep is allowed', async () => {
  requestPermission.mockResolvedValue(allowed);
  await expect(connectHealth()).resolves.toBeUndefined();
});

test('connecting fails when it is refused, or without Health Connect', async () => {
  requestPermission.mockResolvedValue([]);
  await expect(connectHealth()).rejects.toMatchObject({ denied: true });
  initialize.mockResolvedValue(false);
  await expect(connectHealth()).rejects.not.toHaveProperty('denied');
});

test('without permission reading fails as denied, and nothing is read', async () => {
  getGrantedPermissions.mockResolvedValue([]);
  await expect(readSleep(from, to)).rejects.toMatchObject({ denied: true });
  expect(requestPermission).not.toHaveBeenCalled(); // reading by itself never opens a permission screen
  expect(readRecords).not.toHaveBeenCalled();
});

test('a night becomes one sample for each stage', async () => {
  getGrantedPermissions.mockResolvedValue(allowed);
  const [start, middle, end] = ['2026-12-21T22:00:00Z', '2026-12-21T23:00:00Z', '2026-12-22T00:00:00Z'];
  readRecords.mockResolvedValue({
    records: [
      {
        startTime: start,
        endTime: end,
        metadata: { dataOrigin: 'samsung' },
        stages: [
          { startTime: start, endTime: middle, stage: 4 },
          { startTime: middle, endTime: end, stage: 5 },
        ],
      },
    ],
  });
  expect(await readSleep(from, to)).toEqual([
    { start: Date.parse(start), end: Date.parse(middle), stage: 'light', source: 'samsung' },
    { start: Date.parse(middle), end: Date.parse(end), stage: 'deep', source: 'samsung' },
  ]);
});
