/**
 * Configures navigation and shared providers for this section of the Expo application.
 */
import '@/global.css';

import React from 'react';
import { ActivityIndicator, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AuthProvider } from '@/context/AuthContext';
import { useAuthRedirect } from '@/features/auth';

SplashScreen.preventAutoHideAsync();

// Redirect users to auth routes until session restoration has finished.
function RootNavigator() {
  const { isInitializing } = useAuthRedirect();

  if (isInitializing) {
    return (
      <ThemedView className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#208AEF" />
        <ThemedText type="small" themeColor="textSecondary" className="mt-3">
          Checking session...
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="signup" />
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <AnimatedSplashOverlay />
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
