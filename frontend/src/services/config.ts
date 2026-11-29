/**
 * Frontend integrations for REST API requests and real-time socket events.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const PRODUCTION_API_URL = 'https://vehical-services-backend.vercel.app/api';

function extractHost(uri?: string | null): string | null {
  if (!uri) return null;
  const cleaned = uri.replace(/^https?:\/\//, '').split('/')[0];
  const host = cleaned.split(':')[0];
  return host || null;
}

function isLocalUrl(url?: string): boolean {
  if (!url) return false;
  return url.includes('localhost') || url.includes('127.0.0.1');
}

export function getApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  // Explicit remote API URL (e.g. Vercel deployment) applies across all platforms
  if (envUrl && !isLocalUrl(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }

  // On native (Expo Go / dev build), rewrite localhost to the Metro host LAN IP
  if (Platform.OS !== 'web') {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
      (Constants as any).manifest?.debuggerHost;
    const devHost = extractHost(hostUri);

    if (devHost && (!envUrl || isLocalUrl(envUrl))) {
      return `http://${devHost}:5000/api`;
    }
    if (envUrl) return envUrl;
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      if (Platform.OS === 'android') return 'http://10.0.2.2:5000/api';
      return 'http://localhost:5000/api';
    }
    return PRODUCTION_API_URL;
  }

  // On web, match the active browser hostname for local dev, or use production URL
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || /^(\d+\.){3}\d+$/.test(host)) {
      return `http://${host}:5000/api`;
    }
  }

  return envUrl || PRODUCTION_API_URL;
}

export function getSocketUrl(): string {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}
