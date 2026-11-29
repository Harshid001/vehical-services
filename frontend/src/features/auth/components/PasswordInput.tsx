/**
 * Password input field with focus styling and Show/Hide toggle for auth screens.
 */
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

interface PasswordInputProps {
  label?: string;
  labelRight?: React.ReactNode;
  placeholder: string;
  value: string;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onChangeText: (value: string) => void;
}

export function PasswordInput({
  label = 'PASSWORD',
  labelRight,
  placeholder,
  value,
  focused,
  onFocus,
  onBlur,
  onChangeText,
}: PasswordInputProps) {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <View className="flex-row items-center justify-between">
        <ThemedText
          type="smallBold"
          themeColor="textSecondary"
          className="mb-1.5 mt-3 text-[11px] tracking-[0.8px]">
          {label}
        </ThemedText>
        {labelRight}
      </View>
      <View
        className={`flex-row items-center rounded-[11px] border-[1.5px] bg-surface-input dark:bg-surface-inputDark ${
          focused
            ? 'border-brand dark:border-brand-light'
            : 'border-edge-light dark:border-edge-dark'
        }`}>
        <TextInput
          className="flex-1 px-[13px] py-[11px] text-[15px] text-ink-light dark:text-ink-dark"
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          onFocus={onFocus}
          onBlur={onBlur}
          value={value}
          onChangeText={onChangeText}
        />
        <Pressable
          onPress={() => setShowPassword((prev) => !prev)}
          className="px-3.5 py-2.5">
          <ThemedText type="smallBold" themeColor="primary" className="text-[12px]">
            {showPassword ? 'Hide' : 'Show'}
          </ThemedText>
        </Pressable>
      </View>
    </>
  );
}
