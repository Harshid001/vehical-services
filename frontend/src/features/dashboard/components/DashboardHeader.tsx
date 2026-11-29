/**
 * Top dashboard header bar displaying user greeting, role badge, alerts, and profile actions.
 */
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { UserHeaderMeta } from '../services/dashboard.service';

interface DashboardHeaderProps {
  userMeta: UserHeaderMeta;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

export function DashboardHeader({
  userMeta,
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
}: DashboardHeaderProps) {
  return (
    <View className="flex-row items-center justify-between border-b border-edge-light px-6 py-3 dark:border-edge-dark">
      <View>
        <ThemedText
          type="smallBold"
          themeColor="primary"
          className="text-[10px] tracking-[1.2px]">
          VEHICLE & RIDE HUB
        </ThemedText>
        <View className="mt-0.5 flex-row items-center gap-2">
          <ThemedText className="text-[20px] font-bold">Hi, {userMeta.firstName}</ThemedText>
          <View className="rounded-md bg-brand-soft px-2 py-0.5 dark:bg-brand-softDark">
            <ThemedText
              themeColor="primary"
              className="text-[10px] font-bold tracking-[0.4px]">
              {userMeta.roleLabel}
            </ThemedText>
          </View>
        </View>
      </View>

      <View className="flex-row items-center gap-2">
        <TouchableOpacity
          activeOpacity={0.8}
          className="flex-row items-center gap-1.5 rounded-[10px] border border-edge-light bg-surface-card px-[11px] py-2 dark:border-edge-dark dark:bg-surface-cardDark"
          onPress={onOpenNotifications}>
          <ThemedText type="smallBold" className="text-[12px]">
            Alerts
          </ThemedText>
          {unreadCount > 0 && (
            <View className="h-[18px] min-w-[18px] items-center justify-center rounded-lg bg-status-danger px-[5px] dark:bg-status-dangerDark">
              <ThemedText className="text-[10px] font-bold text-white">{unreadCount}</ThemedText>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          className="flex-row items-center gap-[7px] rounded-xl bg-brand py-[5px] pl-1.5 pr-3 dark:bg-brand-light"
          onPress={onOpenProfile}>
          <View className="h-6 w-6 items-center justify-center rounded-lg bg-white/20">
            <ThemedText className="text-[11px] font-extrabold text-white">
              {userMeta.initials}
            </ThemedText>
          </View>
          <ThemedText type="smallBold" className="text-[13px] text-white">
            {userMeta.firstName}
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}
