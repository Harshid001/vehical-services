/**
 * Reusable interface building blocks shared by frontend screens.
 */
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, View } from 'react-native';

import { useAuthContext } from '@/context/AuthContext';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Dashboard</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>Services</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...(props as any)} className="active:opacity-75">
      <View
        className={`rounded-[10px] border px-3.5 py-1.5 ${
          isFocused
            ? 'border-brand bg-brand-soft dark:border-brand-light dark:bg-brand-softDark'
            : 'border-transparent'
        }`}>
        <ThemedText
          type="smallBold"
          className={isFocused ? 'text-brand dark:text-brand-light' : undefined}
          themeColor={isFocused ? undefined : 'textSecondary'}>
          {children}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const { user, logout } = useAuthContext();

  return (
    <View
      {...props}
      className="absolute left-0 right-0 top-0 z-50 w-full flex-row items-center justify-center p-4">
      <ThemedView
        type="backgroundElement"
        className="max-w-content flex-1 flex-row items-center gap-2 rounded-2xl border border-edge-light px-4 py-2.5 dark:border-edge-dark">
        <View className="mr-auto flex-row items-center gap-2">
          <View className="h-[26px] w-[26px] items-center justify-center rounded-lg bg-brand dark:bg-brand-light">
            <ThemedText className="text-[11px] font-extrabold text-white">AC</ThemedText>
          </View>
          <ThemedText type="smallBold">AutoCare & Rides</ThemedText>
        </View>

        {props.children}

        {user && (
          <Pressable
            onPress={logout}
            className="ml-1 rounded-[10px] bg-status-dangerSoft px-3 py-1.5 active:opacity-75 dark:bg-status-dangerSoftDark">
            <ThemedText type="smallBold" themeColor="danger" className="text-[12px]">
              Sign Out
            </ThemedText>
          </Pressable>
        )}
      </ThemedView>
    </View>
  );
}
