// The web demo has no bedtime reminder, and its screens are hidden (see src/demo.js).
// These do nothing, so the code that calls reminderService.js works as it is
export function setupNotifications() {}
export async function loadReminder() {
  return null;
}
export async function turnOnReminder() {
  return false;
}
export async function refreshReminder() {}
export async function turnOffReminder() {}
export async function clearReminder() {}
