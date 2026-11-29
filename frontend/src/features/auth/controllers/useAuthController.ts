/**
 * Auth controller hook exposing authentication state and actions to auth views.
 */
import { useAuthContext } from '@/context/AuthContext';

export function useAuthController() {
  return useAuthContext();
}
