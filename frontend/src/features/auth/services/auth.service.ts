/**
 * Auth feature service: handles authentication endpoints, token persistence, and session helpers.
 */
import { Platform } from 'react-native';
import { LoginDTO, RegisterDTO, UserProfile } from '@/models';
import { apiClient } from '@/services/api.service';

const TOKEN_KEY = 'vehical_service_jwt_token';
const memoryStorage: Record<string, string> = {};

export const authService = {
  getStoredToken(): string | null {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        return window.localStorage.getItem(TOKEN_KEY);
      } catch {
        return null;
      }
    }
    return memoryStorage[TOKEN_KEY] || null;
  },

  saveStoredToken(token: string | null) {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        if (token) {
          window.localStorage.setItem(TOKEN_KEY, token);
        } else {
          window.localStorage.removeItem(TOKEN_KEY);
        }
      } catch {
        // Ignore storage errors
      }
    }
    if (token) {
      memoryStorage[TOKEN_KEY] = token;
    } else {
      delete memoryStorage[TOKEN_KEY];
    }
  },

  setAuthToken(token: string | null) {
    apiClient.setAuthToken(token);
  },

  setUnauthorizedHandler(handler: (() => void) | null) {
    apiClient.setUnauthorizedHandler(handler);
  },

  async register(dto: RegisterDTO): Promise<{ user: UserProfile; token: string }> {
    const data = await apiClient.requestJson<{ user: UserProfile; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    apiClient.setAuthToken(data.token);
    apiClient.setCurrentUser(data.user);
    return data;
  },

  async login(dto: LoginDTO): Promise<{ user: UserProfile; token: string }> {
    const data = await apiClient.requestJson<{ user: UserProfile; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    apiClient.setAuthToken(data.token);
    apiClient.setCurrentUser(data.user);
    return data;
  },

  async getMe(): Promise<UserProfile> {
    const user = await apiClient.requestJson<UserProfile>('/auth/me');
    apiClient.setCurrentUser(user);
    return user;
  },
};
