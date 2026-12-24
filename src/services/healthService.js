// Reading sleep from the phone's health app. Metro picks the file by platform:
// healthService.ios.js reads Apple Health, healthService.android.js reads Health Connect, and this one is for a platform with no health app.

// The health app's name for the button, or null when it can't be read
export const healthApp = null;

// Asks for permission to read sleep
export async function connectHealth() {}

// The sleep samples between two Dates, in the shape src/utils/healthNight.js explains
export async function readSleep() {
  return [];
}
