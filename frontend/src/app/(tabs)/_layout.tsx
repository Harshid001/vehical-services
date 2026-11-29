/**
 * Configures navigation and shared providers for this section of the Expo application.
 */
import React from 'react';
import { Redirect } from 'expo-router';
import AppTabs from '@/components/app-tabs';
import { AppDataProvider } from '@/context/AppDataContext';
import { useAuthContext } from '@/context/AuthContext';

export default function ProtectedTabsLayout() {
  const { isAuthenticated, isInitializing } = useAuthContext();

  if (!isInitializing && !isAuthenticated) {
    return <Redirect href="/signup" />;
  }

  return (
    <AppDataProvider>
      <AppTabs />
    </AppDataProvider>
  );
}
