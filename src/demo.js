import { Platform } from 'react-native';

// The web version is only a demo for the portfolio site: no account, made-up nights, and nothing leaves the browser.
// The files ending in .web.js replace Firebase and the notifications there, and never get into the phone app
export const isDemo = Platform.OS === 'web';
