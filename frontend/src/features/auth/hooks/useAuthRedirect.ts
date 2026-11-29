/**
 * Redirects between auth screens and signed-in tabs once session restoration completes.
 */
import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthContext } from '@/context/AuthContext';

export function useAuthRedirect() {
  const { isAuthenticated, isInitializing } = useAuthContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isInitializing) return;

    const firstSegment = segments[0];
    const inAuthRoute = firstSegment === 'login' || firstSegment === 'signup';

    if (!isAuthenticated && !inAuthRoute) {
      router.replace('/signup');
    } else if (isAuthenticated && inAuthRoute) {
      router.replace('/');
    }
  }, [isAuthenticated, isInitializing, segments, router]);

  return { isAuthenticated, isInitializing };
}
