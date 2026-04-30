import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBaseUrl = () => {
  // In web browser: use localhost
  if (Platform.OS === 'web') {
    return 'http://localhost:3000';
  }

  // On physical device via Expo Go: dynamically derive host from dev server
  const debuggerHost = Constants.expoConfig?.hostUri ?? Constants.manifest?.debuggerHost;
  if (debuggerHost) {
    const host = debuggerHost.split(':')[0];
    return `http://${host}:3000`;
  }

  // Fallback for Android emulator
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
};

export const API_BASE_URL = getBaseUrl();
