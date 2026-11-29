/**
 * Application-wide state provider for the signed-in user session and auth actions.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LoginDTO, RegisterDTO, UserProfile } from '@/models';
import { authService } from '@/features/auth/services/auth.service';
import { socketService } from '@/services/socket.service';

export interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  login: (dto: LoginDTO) => Promise<boolean>;
  register: (dto: RegisterDTO) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Owns the signed-in user and keeps the API client and socket identity in sync.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setError(null);
    authService.setAuthToken(null);
    authService.saveStoredToken(null);
    socketService.disconnect();
  }, []);

  useEffect(() => {
    authService.setUnauthorizedHandler(() => {
      logout();
    });
    return () => authService.setUnauthorizedHandler(null);
  }, [logout]);

  // Restore session if a valid token is stored
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const savedToken = authService.getStoredToken();
      if (!savedToken) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        authService.setAuthToken(savedToken);
        const profile = await authService.getMe();
        if (active) {
          setUser(profile);
          setToken(savedToken);
          socketService.joinUser(profile.id);
        }
      } catch {
        authService.setAuthToken(null);
        authService.saveStoredToken(null);
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (dto: LoginDTO): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.login(dto);
      authService.setAuthToken(data.token);
      authService.saveStoredToken(data.token);
      setUser(data.user);
      setToken(data.token);
      socketService.joinUser(data.user.id);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (dto: RegisterDTO): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authService.register(dto);
      authService.setAuthToken(data.token);
      authService.saveStoredToken(data.token);
      setUser(data.user);
      setToken(data.token);
      socketService.joinUser(data.user.id);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Registration failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isInitializing,
        isLoading,
        error,
        clearError,
        login,
        register,
        logout,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return ctx;
}
