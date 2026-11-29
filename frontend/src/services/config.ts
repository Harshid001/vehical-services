/**
 * Frontend integrations for REST API requests and real-time socket events.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';

function extractHost(uri?: string | null): string | null {
  if (!uri) return null;
  const cleaned = uri.replace(/^https?:\/\//, '').split('/')[0];
  const host = cleaned.split(':')[0];
  return host || null;
}

export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  // On native (Expo Go / dev build), rewrite localhost to the Metro host LAN IP
  if (Platform.OS !== 'web') {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
      (Constants as any).manifest?.debuggerHost;
    const devHost = extractHost(hostUri);

    if (devHost && (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1'))) {
      return `http://${devHost}:5000/api`;
    }
    if (envUrl) return envUrl;
    if (Platform.OS === 'android') return 'http://10.0.2.2:5000/api';
    return 'http://localhost:5000/api';
  }

  // On web, match the active browser hostname if envUrl is unset or points to localhost
  if (typeof window !== 'undefined' && window.location?.hostname) {
    if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
      return `http://${window.location.hostname}:5000/api`;
    }
  }

  return envUrl || 'http://localhost:5000/api';
}

export function getSocketUrl(): string {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}
