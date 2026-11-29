/**
 * Login screen presentation view wired to useAuthController.
 */
import React, { useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { AuthScreenShell } from '../components/AuthScreenShell';
import { PasswordInput } from '../components/PasswordInput';
import { useAuthController } from '../controllers/useAuthController';

export function LoginView() {
  const router = useRouter();
  const theme = useTheme();
  const { login, isLoading, error, clearError } = useAuthController();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || error;

  const resetErrors = () => {
    if (displayError) {
      setLocalError(null);
      clearError();
    }
  };

  const handleSwitchToSignUp = () => {
    clearError();
    setLocalError(null);
    router.replace('/signup');
  };

  const handleLogin = async () => {
    setLocalError(null);
    clearError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    const ok = await login({ email: trimmedEmail, password });
    if (ok) {
      router.replace('/');
    }
  };

  return (
    <AuthScreenShell
      mode="login"
      heading="Welcome back"
      subheading="Log in to manage your vehicles, book rides, and track service appointments."
      error={displayError}
      onSwitchMode={handleSwitchToSignUp}>
      <ThemedText
        type="smallBold"
        themeColor="textSecondary"
        className="mb-1.5 mt-3 text-[11px] tracking-[0.8px]">
        EMAIL ADDRESS
      </ThemedText>
      <TextInput
        className={`rounded-[11px] border-[1.5px] bg-surface-input px-[13px] py-[11px] text-[15px] text-ink-light dark:bg-surface-inputDark dark:text-ink-dark ${
          focusedField === 'email'
            ? 'border-brand dark:border-brand-light'
            : 'border-edge-light dark:border-edge-dark'
        }`}
        placeholder="you@example.com"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        onFocus={() => setFocusedField('email')}
        onBlur={() => setFocusedField(null)}
        value={email}
        onChangeText={(val) => {
          setEmail(val);
          resetErrors();
        }}
      />

      <PasswordInput
        placeholder="Enter your password"
        value={password}
        focused={focusedField === 'password'}
        onFocus={() => setFocusedField('password')}
        onBlur={() => setFocusedField(null)}
        onChangeText={(val) => {
          setPassword(val);
          resetErrors();
        }}
      />

      <TouchableOpacity
        activeOpacity={0.85}
        className={`mt-6 items-center rounded-xl bg-brand py-3.5 dark:bg-brand-light ${
          isLoading ? 'opacity-65' : ''
        }`}
        disabled={isLoading}
        onPress={handleLogin}>
        {isLoading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <ThemedText className="text-[15px] font-bold text-white">Log In to Dashboard</ThemedText>
        )}
      </TouchableOpacity>

      <TouchableOpacity className="mt-4 items-center py-1" onPress={handleSwitchToSignUp}>
        <ThemedText type="small" themeColor="textSecondary">
          Don&apos;t have an account?{' '}
          <ThemedText type="smallBold" themeColor="primary">
            Sign Up
          </ThemedText>
        </ThemedText>
      </TouchableOpacity>
    </AuthScreenShell>
  );
}
