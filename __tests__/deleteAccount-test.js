import { deleteUser, reauthenticateWithCredential } from 'firebase/auth';
import { getDocsFromServer, writeBatch } from 'firebase/firestore';
import { deleteAccount } from '../src/services/accountService';
import { clearReminder } from '../src/services/reminderService';

jest.mock('../src/firebase', () => ({ db: {}, auth: {} }));
jest.mock('../src/services/reminderService', () => ({ clearReminder: jest.fn() }));
jest.mock('firebase/auth', () => ({
  deleteUser: jest.fn(),
  reauthenticateWithCredential: jest.fn(),
  EmailAuthProvider: { credential: (email, password) => ({ email, password }) },
}));
jest.mock('firebase/firestore', () => ({
  collection: (db, ...path) => path.join('/'),
  getDocsFromServer: jest.fn(),
  writeBatch: jest.fn(),
}));

const user = { uid: 'u1', email: 'a@example.com' };
let steps;
let deleted;

function saveNights(count) {
  getDocsFromServer.mockImplementation(async (path) => ({
    docs: Array.from({ length: count }, (_, i) => ({ ref: `${path}/${i}` })),
  }));
}

beforeEach(() => {
  jest.resetAllMocks();
  steps = [];
  deleted = [];
  saveNights(2);
  reauthenticateWithCredential.mockImplementation(async () => steps.push('password'));
  writeBatch.mockImplementation(() => ({
    delete: (ref) => deleted.push(ref),
    commit: async () => steps.push('nights'),
  }));
  deleteUser.mockImplementation(async () => steps.push('account'));
  clearReminder.mockImplementation(async () => steps.push('reminder'));
});

test('checks the password, then deletes the nights, then the account', async () => {
  await deleteAccount(user, 'secret');
  expect(reauthenticateWithCredential).toHaveBeenCalledWith(user, { email: 'a@example.com', password: 'secret' });
  expect(steps).toEqual(['password', 'nights', 'account', 'reminder']);
  expect(deleted).toEqual(['users/u1/nights/0', 'users/u1/nights/1']);
});

test('a wrong password deletes nothing', async () => {
  reauthenticateWithCredential.mockRejectedValue({ code: 'auth/invalid-credential' });
  await expect(deleteAccount(user, 'wrong')).rejects.toMatchObject({ code: 'auth/invalid-credential' });
  expect(deleted).toEqual([]);
  expect(deleteUser).not.toHaveBeenCalled();
});

test('if the nights cannot be deleted, the account stays', async () => {
  getDocsFromServer.mockRejectedValue({ code: 'unavailable' });
  await expect(deleteAccount(user, 'secret')).rejects.toMatchObject({ code: 'unavailable' });
  expect(deleteUser).not.toHaveBeenCalled();
});

test('an account with no nights, or with more than one batch of them', async () => {
  saveNights(0);
  await deleteAccount(user, 'secret');
  expect(steps).toEqual(['password', 'account', 'reminder']);
  steps = [];
  saveNights(501);
  await deleteAccount(user, 'secret');
  expect(steps).toEqual(['password', 'nights', 'nights', 'account', 'reminder']);
  expect(deleted).toHaveLength(501);
});

test('a problem with the reminder does not look like a failed deletion', async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  clearReminder.mockRejectedValue(new Error('no storage'));
  await expect(deleteAccount(user, 'secret')).resolves.toBeUndefined();
});
