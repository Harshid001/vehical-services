/**
 * Renders the BookingHistoryView interface and reports user actions through callback props.
 */
import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Booking } from '@/models';

interface BookingHistoryViewProps {
  bookings: Booking[];
  isLoading?: boolean;
  onCancelBooking: (id: string) => Promise<boolean>;
  onBrowseServices?: () => void;
}

const STATUS_BADGE_CLASSES: Record<
  Booking['status'],
  { bg: string; text: 'success' | 'primary' | 'textSecondary' | 'danger' | 'warning' }
> = {
  confirmed: {
    bg: 'bg-status-successSoft dark:bg-status-successSoftDark',
    text: 'success',
  },
  in_progress: {
    bg: 'bg-brand-soft dark:bg-brand-softDark',
    text: 'primary',
  },
  completed: {
    bg: 'bg-surface-input dark:bg-surface-inputDark',
    text: 'textSecondary',
  },
  cancelled: {
    bg: 'bg-status-dangerSoft dark:bg-status-dangerSoftDark',
    text: 'danger',
  },
  pending: {
    bg: 'bg-status-warningSoft dark:bg-status-warningSoftDark',
    text: 'warning',
  },
};

export function BookingHistoryView({
  bookings,
  isLoading,
  onCancelBooking,
  onBrowseServices,
}: BookingHistoryViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const filtered = bookings.filter((b) =>
    statusFilter === 'all' ? true : b.status === statusFilter
  );

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      <View className="mb-2 mt-4 flex-row items-center justify-between">
        <View>
          <ThemedText className="text-[20px] font-bold">Service Appointments</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            View past and scheduled maintenance bookings
          </ThemedText>
        </View>
        {onBrowseServices && (
          <TouchableOpacity
            activeOpacity={0.85}
            className="rounded-[10px] bg-brand px-3.5 py-[9px] dark:bg-brand-light"
            onPress={onBrowseServices}>
            <ThemedText type="smallBold" className="text-[12px] text-white">
              + Book Service
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Pills */}
      <View className="mb-4 flex-row gap-2">
        {[
          { key: 'all', label: `All (${bookings.length})` },
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map((item) => {
          const active = statusFilter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              className={`rounded-2xl border px-3 py-1.5 ${
                active
                  ? 'border-brand bg-brand dark:border-brand-light dark:bg-brand-light'
                  : 'border-edge-light bg-surface-card dark:border-edge-dark dark:bg-surface-cardDark'
              }`}
              onPress={() => setStatusFilter(item.key as any)}>
              <ThemedText
                type="smallBold"
                className={`text-[12px] ${
                  active ? 'text-white' : 'text-ink-muted dark:text-ink-mutedDark'
                }`}>
                {item.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <ThemedView
          type="backgroundElement"
          className="items-center rounded-2xl border border-edge-light p-6 dark:border-edge-dark">
          <ThemedText type="default" className="mb-1 font-semibold">
            {isLoading ? 'Loading bookings...' : 'No booking records found'}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="text-center">
            Book any maintenance or repair package from Services to see it here.
          </ThemedText>
        </ThemedView>
      ) : (
        filtered.map((b) => {
          const statusStyle = STATUS_BADGE_CLASSES[b.status] ?? STATUS_BADGE_CLASSES.pending;
          const confirming = confirmCancelId === b.id;
          return (
            <ThemedView
              key={b.id}
              type="backgroundElement"
              className="mb-2 rounded-[14px] border border-edge-light p-4 dark:border-edge-dark">
              <View className="flex-row items-start justify-between">
                <View className="mr-2 flex-1">
                  <ThemedText type="default" className="font-bold">
                    {b.serviceName}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" className="mt-0.5">
                    {b.vehicleName} ({b.licensePlate})
                  </ThemedText>
                </View>
                <View className={`rounded-lg px-[9px] py-1 ${statusStyle.bg}`}>
                  <ThemedText
                    type="smallBold"
                    themeColor={statusStyle.text}
                    className="text-[11px]">
                    {b.status.toUpperCase()}
                  </ThemedText>
                </View>
              </View>

              <View className="mt-2 flex-row justify-between">
                <ThemedText type="code" themeColor="textSecondary">
                  {b.date} • {b.timeSlot}
                </ThemedText>
                <ThemedText type="smallBold" themeColor="primary">
                  Est. ${b.estimatedCost.toFixed(2)}
                </ThemedText>
              </View>

              {b.notes ? (
                <ThemedText type="small" themeColor="textSecondary" className="mt-2 italic">
                  Note: {b.notes}
                </ThemedText>
              ) : null}

              {(b.status === 'confirmed' || b.status === 'pending') && (
                <View className="mt-2 flex-row justify-end border-t border-edge-light pt-2 dark:border-edge-dark">
                  {confirming ? (
                    <View className="flex-row gap-1.5">
                      <TouchableOpacity
                        className="rounded-lg bg-status-danger px-3 py-1.5 dark:bg-status-dangerDark"
                        onPress={async () => {
                          await onCancelBooking(b.id);
                          setConfirmCancelId(null);
                        }}>
                        <ThemedText type="smallBold" className="text-[12px] text-white">
                          Confirm Cancel
                        </ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="rounded-lg border border-edge-light px-2.5 py-1.5 dark:border-edge-dark"
                        onPress={() => setConfirmCancelId(null)}>
                        <ThemedText type="small" className="text-[12px]">
                          Keep
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      className="rounded-lg bg-status-dangerSoft px-3 py-1.5 dark:bg-status-dangerSoftDark"
                      onPress={() => setConfirmCancelId(b.id)}>
                      <ThemedText type="smallBold" themeColor="danger" className="text-[12px]">
                        Cancel Appointment
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </ThemedView>
          );
        })
      )}
      <View className="h-16" />
    </ScrollView>
  );
}
