/**
 * Defines the auth model data shape used across the application.
 */
export interface UserProfile {
  id: string,
  name: string,
  email: string,
  role: 'user' | 'rider' | 'driver' | 'admin',
  phone?: string,
}

export interface AuthState {
  user: UserProfile | null,
  token: string | null,
  isAuthenticated: boolean,
}

export interface RegisterDTO {
  name: string,
  email: string,
  password: string,
  phone?: string,
  role?: 'user' | 'rider' | 'driver',
}

export interface LoginDTO {
  email: string,
  password: string,
}
