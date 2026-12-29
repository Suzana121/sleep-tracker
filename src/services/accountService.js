import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { deleteAllNights } from './sleepService';
import { clearReminder } from './reminderService';

// Deletes the account and everything saved for it. It can't be undone.
// The order matters:
// 1. The password first: Firebase only deletes an account after a recent login, and a wrong one stops here
// 2. The nights before the account: without the account, the Security Rules no longer allow deleting them
// If a step fails the account is still there, so trying again continues from where it stopped
export async function deleteAccount(user, password) {
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  await deleteAllNights(user.uid);
  await deleteUser(user);
  // The account is already gone, so a problem here must not look like a failed deletion
  await clearReminder().catch((e) => console.log('Reminder clear error:', e));
}
