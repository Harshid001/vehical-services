/**
 * Sign-up screen presentation view wired to useAuthController.
 */
import React, { useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { AuthScreenShell } from '../components/AuthScreenShell';
import { PasswordInput } from '../components/PasswordInput';
import { useAuthController } from '../controllers/useAuthController';

export function SignUpView() {
  const router = useRouter();
  const theme = useTheme();
  const { register, isLoading, error, clearError } = useAuthController();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'driver'>('user');
  const [focusedField, setFocusedField] = useState<'name' | 'email' | 'password' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || error;

  const resetErrors = () => {
    if (displayError) {
      setLocalError(null);
      clearError();
    }
  };

  const handleSwitchToLogin = () => {
    clearError();
    setLocalError(null);
    router.replace('/login');
  };

  const passwordStrength =
    password.length === 0
      ? null
      : password.length < 6
        ? {
            label: 'Too short',
            textColor: 'text-status-danger dark:text-status-dangerDark',
            barColor: 'bg-status-danger dark:bg-status-dangerDark',
            widthClass: 'w-[30%]',
          }
        : password.length < 10
          ? {
              label: 'Good',
              textColor: 'text-status-warning',
              barColor: 'bg-status-warning',
              widthClass: 'w-[65%]',
            }
          : {
              label: 'Strong',
              textColor: 'text-status-success',
              barColor: 'bg-status-success',
              widthClass: 'w-full',
            };

  const handleSignUp = async () => {
    setLocalError(null);
    clearError();

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    const ok = await register({
      name: trimmedName || trimmedEmail.split('@')[0],
      email: trimmedEmail,
      password,
      role,
    });

    if (ok) {
      router.replace('/');
    }
  };

  return (
    <AuthScreenShell
      mode="signup"
      heading="Create your account"
      subheading="Manage your fleet, book garage maintenance, and request rides in one place."
      error={displayError}
      onSwitchMode={handleSwitchToLogin}>
      <ThemedText
        type="smallBold"
        themeColor="textSecondary"
        className="mb-1.5 mt-3 text-[11px] tracking-[0.8px]">
        FULL NAME
      </ThemedText>
      <TextInput
        className={`rounded-[11px] border-[1.5px] bg-surface-input px-[13px] py-[11px] text-[15px] text-ink-light dark:bg-surface-inputDark dark:text-ink-dark ${
          focusedField === 'name'
            ? 'border-brand dark:border-brand-light'
            : 'border-edge-light dark:border-edge-dark'
        }`}
        placeholder="Enter your full name"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="words"
        onFocus={() => setFocusedField('name')}
        onBlur={() => setFocusedField(null)}
        value={name}
        onChangeText={(val) => {
          setName(val);
          resetErrors();
        }}
      />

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
        placeholder="Minimum 6 characters"
        value={password}
        focused={focusedField === 'password'}
        onFocus={() => setFocusedField('password')}
        onBlur={() => setFocusedField(null)}
        onChangeText={(val) => {
          setPassword(val);
          resetErrors();
        }}
        labelRight={
          passwordStrength ? (
            <ThemedText type="smallBold" className={`text-[11px] ${passwordStrength.textColor}`}>
              {passwordStrength.label}
            </ThemedText>
          ) : undefined
        }
      />

      {passwordStrength && (
        <View className="mt-2 h-1 overflow-hidden rounded-sm bg-edge-light dark:bg-edge-dark">
          <View className={`h-full rounded-sm ${passwordStrength.barColor} ${passwordStrength.widthClass}`} />
        </View>
      )}

      <ThemedText
        type="smallBold"
        themeColor="textSecondary"
        className="mb-1.5 mt-3 text-[11px] tracking-[0.8px]">
        ACCOUNT TYPE
      </ThemedText>
      <View className="flex-row gap-2">
        {(
          [
            { key: 'user', title: 'User', subtitle: 'Rides & service' },
            { key: 'driver', title: 'Driver', subtitle: 'Manage trips' },
          ] as const
        ).map((item) => {
          const active = role === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.85}
              className={`flex-1 rounded-xl border-[1.5px] px-3 py-2.5 ${
                active
                  ? 'border-brand bg-brand-soft dark:border-brand-light dark:bg-brand-softDark'
                  : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
              }`}
              onPress={() => setRole(item.key)}>
              <View className="flex-row items-center gap-2">
                <View
                  className={`h-4 w-4 items-center justify-center rounded-full border-[1.5px] ${
                    active
                      ? 'border-brand dark:border-brand-light'
                      : 'border-ink-muted dark:border-ink-mutedDark'
                  }`}>
                  {active && <View className="h-2 w-2 rounded-full bg-brand dark:bg-brand-light" />}
                </View>
                <ThemedText
                  type="smallBold"
                  className={active ? 'text-brand dark:text-brand-light' : undefined}>
                  {item.title}
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary" className="mt-0.5 text-[11px]">
                {item.subtitle}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        className={`mt-6 items-center rounded-xl bg-brand py-3.5 dark:bg-brand-light ${
          isLoading ? 'opacity-65' : ''
        }`}
        disabled={isLoading}
        onPress={handleSignUp}>
        {isLoading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <ThemedText className="text-[15px] font-bold text-white">Create Account</ThemedText>
        )}
      </TouchableOpacity>

      <TouchableOpacity className="mt-4 items-center py-1" onPress={handleSwitchToLogin}>
        <ThemedText type="small" themeColor="textSecondary">
          Already have an account?{' '}
          <ThemedText type="smallBold" themeColor="primary">
            Log In
          </ThemedText>
        </ThemedText>
      </TouchableOpacity>
    </AuthScreenShell>
  );
}
