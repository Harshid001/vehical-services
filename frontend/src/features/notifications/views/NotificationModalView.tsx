/**
 * Renders the NotificationModalView interface and reports user actions through callback props.
 */
import React from 'react';
import { Modal, ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NotificationItem } from '@/models';

interface NotificationModalViewProps {
  visible: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead?: () => void;
  onRefresh?: () => void;
}

export function NotificationModalView({
  visible,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onRefresh,
}: NotificationModalViewProps) {
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 items-center justify-end bg-[#0F172A]/60">
        <ThemedView
          type="backgroundElement"
          className="max-h-[80%] w-full max-w-content rounded-t-[20px] border border-b-0 border-edge-light p-6 dark:border-edge-dark">
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <ThemedText className="text-[19px] font-bold">Notifications</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" className="text-[12px]">
                Real-time ride and service updates
              </ThemedText>
            </View>
            <View className="flex-row items-center gap-2">
              {onRefresh && (
                <TouchableOpacity
                  onPress={onRefresh}
                  className="rounded-lg border border-edge-light px-2.5 py-1.5 dark:border-edge-dark">
                  <ThemedText type="smallBold" themeColor="primary" className="text-[12px]">
                    Refresh
                  </ThemedText>
                </TouchableOpacity>
              )}
              {hasUnread && onMarkAllRead && (
                <TouchableOpacity
                  onPress={onMarkAllRead}
                  className="rounded-lg border border-transparent bg-brand-soft px-2.5 py-1.5 dark:bg-brand-softDark">
                  <ThemedText type="smallBold" themeColor="primary" className="text-[12px]">
                    Mark all read
                  </ThemedText>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} className="px-2 py-1.5">
                <ThemedText type="smallBold">Close</ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView className="mb-4" showsVerticalScrollIndicator={false}>
            {notifications.length === 0 ? (
              <ThemedView className="items-center rounded-xl border border-edge-light bg-surface-input p-6 dark:border-edge-dark dark:bg-surface-inputDark">
                <ThemedText type="small" themeColor="textSecondary">
                  No notifications yet. Live updates will appear here.
                </ThemedText>
              </ThemedView>
            ) : (
              notifications.map((n) => (
                <TouchableOpacity
                  key={n.id}
                  activeOpacity={0.8}
                  onPress={() => onMarkRead(n.id)}
                  className={`mb-2 rounded-xl border p-4 ${
                    n.isRead
                      ? 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                      : 'border-brand bg-brand-soft dark:border-brand-light dark:bg-brand-softDark'
                  }`}>
                  <View className="flex-row items-center justify-between">
                    <ThemedText type="default" className="flex-1 font-bold">
                      {n.title}
                    </ThemedText>
                    {!n.isRead && (
                      <View className="ml-2 h-2 w-2 rounded-full bg-brand dark:bg-brand-light" />
                    )}
                  </View>
                  <ThemedText type="small" themeColor="textSecondary" className="mt-1">
                    {n.message}
                  </ThemedText>
                  <ThemedText type="code" themeColor="textSecondary" className="mt-1.5 text-[10px]">
                    {new Date(n.createdAt).toLocaleString()}
                  </ThemedText>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </ThemedView>
      </View>
    </Modal>
  );
}
