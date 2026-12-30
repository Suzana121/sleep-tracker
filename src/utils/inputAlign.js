import { Platform } from 'react-native';
import { isRTL } from '../i18n';

// The side a text field starts from: right in Hebrew, left in English and Russian.
// On iPhone 'left' already means "start", like in AppText. On Android it is the real left in a TextInput,
// and 'start' would follow the letters she types (an English name would jump to the left)
export const inputAlign = () => (Platform.OS === 'android' && isRTL() ? 'right' : 'left');
