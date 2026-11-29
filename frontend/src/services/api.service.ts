/**
 * Shared HTTP client centralizing base URL, bearer headers, timeouts, and error handling.
 */
import { UserProfile } from '@/models';
import { getApiBaseUrl } from './config';

const API_BASE_URL = getApiBaseUrl();

class ApiClient {
  private token: string | null = null;
  private currentUser: UserProfile | null = null;
  private onUnauthorized: (() => void) | null = null;

  setAuthToken(token: string | null) {
    this.token = token;
    if (!token) {
      this.currentUser = null;
    }
  }

  getAuthToken(): string | null {
    return this.token;
  }

  setCurrentUser(user: UserProfile | null) {
    this.currentUser = user;
  }

  getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  setUnauthorizedHandler(handler: (() => void) | null) {
    this.onUnauthorized = handler;
  }

  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  // All feature services share this request path so network and server errors are handled consistently.
  async requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 10000) : null;

    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        signal: controller?.signal,
        headers: {
          ...this.getAuthHeaders(),
          ...(options.headers as Record<string, string> | undefined),
        },
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        throw new Error(`Request timed out connecting to ${API_BASE_URL}.`);
      }
      throw new Error(
        `Cannot connect to server at ${API_BASE_URL}. Make sure backend is running and reachable on this network.`
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }

    let json: any = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (res.status === 401) {
      if (path !== '/auth/login' && path !== '/auth/register' && this.onUnauthorized) {
        this.onUnauthorized();
      }
      throw new Error(json?.message || 'Unauthorized. Please log in again.');
    }

    if (!res.ok) {
      throw new Error(json?.message || `Request failed (${res.status})`);
    }

    return (json?.data ?? json) as T;
  }
}

export const apiClient = new ApiClient();
