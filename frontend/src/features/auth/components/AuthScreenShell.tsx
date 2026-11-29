/**
 * Shared authentication card shell with brand header, mode tabs, and error banner.
 */
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

interface AuthScreenShellProps {
  mode: 'login' | 'signup';
  heading: string;
  subheading: string;
  error: string | null;
  onSwitchMode: () => void;
  children: React.ReactNode;
}

export function AuthScreenShell({
  mode,
  heading,
  subheading,
  error,
  onSwitchMode,
  children,
}: AuthScreenShellProps) {
  const isSignUp = mode === 'signup';

  return (
    <ThemedView className="flex-1">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerClassName="flex-grow items-center justify-center p-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="w-full max-w-[440px]">
            {/* Brand Header */}
            <View className="mb-4 items-center">
              <View className="mb-2 h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-brand dark:bg-brand-light">
                <ThemedText className="text-[19px] font-extrabold tracking-[0.5px] text-white">
                  AC
                </ThemedText>
              </View>
              <ThemedText
                type="smallBold"
                themeColor="primary"
                className="mb-1 text-[11px] tracking-[1.4px]">
                AUTOCARE & RIDES
              </ThemedText>
              <ThemedText className="text-center text-[26px] font-bold leading-8">
                {heading}
              </ThemedText>
              <ThemedText
                type="small"
                themeColor="textSecondary"
                className="mt-1.5 max-w-[340px] text-center">
                {subheading}
              </ThemedText>
            </View>

            {/* Auth Card */}
            <ThemedView
              type="backgroundElement"
              className="overflow-hidden rounded-[20px] border border-edge-light p-6 dark:border-edge-dark">
              <View className="absolute left-0 right-0 top-0 h-1 bg-brand dark:bg-brand-light" />

              {/* Mode Switcher */}
              <View className="mb-4 mt-1 flex-row rounded-xl border border-edge-light bg-surface-input p-1 dark:border-edge-dark dark:bg-surface-inputDark">
                {isSignUp ? (
                  <>
                    <View className="flex-1 items-center rounded-lg bg-brand py-[9px] dark:bg-brand-light">
                      <ThemedText type="smallBold" className="text-white">
                        Sign Up
                      </ThemedText>
                    </View>
                    <TouchableOpacity
                      className="flex-1 items-center rounded-lg py-[9px]"
                      onPress={onSwitchMode}>
                      <ThemedText type="smallBold" themeColor="textSecondary">
                        Log In
                      </ThemedText>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      className="flex-1 items-center rounded-lg py-[9px]"
                      onPress={onSwitchMode}>
                      <ThemedText type="smallBold" themeColor="textSecondary">
                        Sign Up
                      </ThemedText>
                    </TouchableOpacity>
                    <View className="flex-1 items-center rounded-lg bg-brand py-[9px] dark:bg-brand-light">
                      <ThemedText type="smallBold" className="text-white">
                        Log In
                      </ThemedText>
                    </View>
                  </>
                )}
              </View>

              {error && (
                <View className="mb-2 rounded-[10px] border border-status-danger bg-status-dangerSoft p-2.5 dark:border-status-dangerDark dark:bg-status-dangerSoftDark">
                  <ThemedText type="small" themeColor="danger" className="text-[13px] font-medium">
                    {error}
                  </ThemedText>
                </View>
              )}

              {children}
            </ThemedView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}
