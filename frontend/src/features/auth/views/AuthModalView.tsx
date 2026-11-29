/**
 * Renders the AuthModalView interface and reports user actions through callback props.
 */
import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { LoginDTO, RegisterDTO, UserProfile } from '@/models';

interface AuthModalViewProps {
  visible: boolean;
  onClose: () => void;
  onLogin: (dto: LoginDTO) => Promise<boolean>;
  onRegister: (dto: RegisterDTO) => Promise<boolean>;
  currentUser: UserProfile | null;
  onLogout: () => void;
}

export function AuthModalView({
  visible,
  onClose,
  onLogin,
  onRegister,
  currentUser,
  onLogout,
}: AuthModalViewProps) {
  const theme = useTheme();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const initials =
    (currentUser?.name || 'U')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'U';

  const handleSubmit = async () => {
    setFormError(null);
    if (!email.trim() || !password.trim()) {
      setFormError('Please enter email and password.');
      return;
    }

    if (isRegisterMode) {
      if (!name.trim()) {
        setFormError('Please enter your name.');
        return;
      }
      const ok = await onRegister({ name: name.trim(), email: email.trim(), password });
      if (ok) onClose();
    } else {
      const ok = await onLogin({ email: email.trim(), password });
      if (ok) onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 justify-center bg-[#0F172A]/60 p-6">
        <ThemedView
          type="backgroundElement"
          className="w-full max-w-[420px] self-center rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
          {currentUser ? (
            <View>
              <View className="mb-4 flex-row items-center gap-3">
                <View className="h-12 w-12 items-center justify-center rounded-[14px] bg-brand dark:bg-brand-light">
                  <ThemedText className="text-[18px] font-extrabold text-white">
                    {initials}
                  </ThemedText>
                </View>
                <View className="flex-1">
                  <ThemedText className="text-[19px] font-bold">{currentUser.name}</ThemedText>
                  <ThemedText type="code" themeColor="textSecondary">
                    {currentUser.email}
                  </ThemedText>
                </View>
              </View>

              <View className="rounded-xl border border-edge-light bg-surface-input p-3 dark:border-edge-dark dark:bg-surface-inputDark">
                <View className="flex-row items-center justify-between">
                  <ThemedText type="small" themeColor="textSecondary">
                    Account Role
                  </ThemedText>
                  <ThemedText type="smallBold" themeColor="primary">
                    {(currentUser.role === 'rider' ? 'user' : currentUser.role)?.toUpperCase()}
                  </ThemedText>
                </View>
                <View className="mt-2 flex-row items-center justify-between">
                  <ThemedText type="small" themeColor="textSecondary">
                    Session Status
                  </ThemedText>
                  <ThemedText type="smallBold" themeColor="success">
                    JWT Authenticated
                  </ThemedText>
                </View>
              </View>

              <View className="mt-6 flex-row justify-end gap-2.5">
                <TouchableOpacity
                  className="rounded-[10px] bg-status-dangerSoft px-3.5 py-2.5 dark:bg-status-dangerSoftDark"
                  onPress={() => {
                    onLogout();
                    onClose();
                  }}>
                  <ThemedText themeColor="danger" className="font-bold">
                    Sign Out
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  className="rounded-[10px] bg-brand px-[18px] py-2.5 dark:bg-brand-light"
                  onPress={onClose}>
                  <ThemedText className="font-bold text-white">Done</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View>
              <ThemedText className="text-[19px] font-bold">
                {isRegisterMode ? 'Create Account' : 'Sign In'}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" className="mb-3">
                JWT Authentication protected via Helmet & Zod
              </ThemedText>

              {formError && (
                <View className="mb-2 rounded-[10px] border border-status-danger bg-status-dangerSoft p-2.5 dark:border-status-dangerDark dark:bg-status-dangerSoftDark">
                  <ThemedText type="small" themeColor="danger">
                    {formError}
                  </ThemedText>
                </View>
              )}

              {isRegisterMode && (
                <>
                  <ThemedText
                    type="smallBold"
                    themeColor="textSecondary"
                    className="mb-1 mt-2 text-[11px]">
                    FULL NAME
                  </ThemedText>
                  <TextInput
                    className="mb-2 rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
                    placeholder="Enter your full name"
                    placeholderTextColor={theme.textSecondary}
                    value={name}
                    onChangeText={setName}
                  />
                </>
              )}

              <ThemedText
                type="smallBold"
                themeColor="textSecondary"
                className="mb-1 mt-2 text-[11px]">
                EMAIL ADDRESS
              </ThemedText>
              <TextInput
                className="mb-2 rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
                placeholder="you@example.com"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <ThemedText
                type="smallBold"
                themeColor="textSecondary"
                className="mb-1 mt-2 text-[11px]">
                PASSWORD
              </ThemedText>
              <TextInput
                className="mb-2 rounded-[10px] border border-edge-light bg-surface-input p-2.5 text-[14px] text-ink-light dark:border-edge-dark dark:bg-surface-inputDark dark:text-ink-dark"
                placeholder="••••••••"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                className="mt-4 items-center rounded-[10px] bg-brand py-3 dark:bg-brand-light"
                onPress={handleSubmit}>
                <ThemedText className="font-bold text-white">
                  {isRegisterMode ? 'Create Account' : 'Sign In'}
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                className="my-2 items-center"
                onPress={() => setIsRegisterMode(!isRegisterMode)}>
                <ThemedText type="small" themeColor="textSecondary">
                  {isRegisterMode
                    ? 'Already have an account? Sign In'
                    : "Don't have an account? Register"}
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity className="items-center py-1.5" onPress={onClose}>
                <ThemedText type="small" themeColor="textSecondary">
                  Cancel
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </ThemedView>
      </View>
    </Modal>
  );
}
