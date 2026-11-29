/**
 * Renders the RideTrackingView interface and reports user actions through callback props.
 */
import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ride } from '@/models';

interface RideTrackingViewProps {
  ride: Ride | null;
  onCancelRide: (id: string) => Promise<boolean>;
  onBackToBooking: () => void;
  onRefreshRide?: () => void;
}

const STEPS: { status: Ride['status']; label: string }[] = [
  { status: 'requested', label: 'Requested' },
  { status: 'accepted', label: 'Accepted' },
  { status: 'arrived', label: 'Arrived' },
  { status: 'in_progress', label: 'On Trip' },
  { status: 'completed', label: 'Completed' },
];

export function RideTrackingView({
  ride,
  onCancelRide,
  onBackToBooking,
  onRefreshRide,
}: RideTrackingViewProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!ride) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <ThemedView
          type="backgroundElement"
          className="w-full max-w-[420px] items-center rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
          <View className="mb-3 h-12 w-12 items-center justify-center rounded-[14px] bg-brand-soft dark:bg-brand-softDark">
            <ThemedText type="smallBold" themeColor="primary">
              GPS
            </ThemedText>
          </View>
          <ThemedText className="text-[20px] font-bold">No Active Ride</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="my-2 text-center">
            You do not have any ongoing ride tracking sessions right now.
          </ThemedText>
          <TouchableOpacity
            className="mt-2 rounded-[10px] bg-brand px-5 py-[11px] dark:bg-brand-light"
            onPress={onBackToBooking}>
            <ThemedText className="font-bold text-white">Request a Ride</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </View>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.status === ride.status);

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      <ThemedView
        type="backgroundElement"
        className="mt-2 rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
        <View className="mb-4 flex-row items-start justify-between">
          <View className="flex-1">
            <ThemedText
              type="smallBold"
              themeColor="primary"
              className="text-[11px] tracking-[0.8px]">
              LIVE TRACKING • SOCKET.IO
            </ThemedText>
            <ThemedText className="mt-0.5 text-[20px] font-bold">
              {ride.status === 'requested' && 'Searching for Driver...'}
              {ride.status === 'accepted' && 'Driver En Route'}
              {ride.status === 'arrived' && 'Driver Has Arrived'}
              {ride.status === 'in_progress' && 'Trip In Progress'}
              {ride.status === 'completed' && 'Trip Completed'}
              {ride.status === 'cancelled' && 'Ride Cancelled'}
            </ThemedText>
          </View>
          <View className="rounded-[10px] bg-status-successSoft px-3 py-1.5 dark:bg-status-successSoftDark">
            <ThemedText themeColor="success" className="text-[18px] font-extrabold">
              ${ride.fare.toFixed(2)}
            </ThemedText>
          </View>
        </View>

        {/* Progress Stepper */}
        <View className="relative my-2 flex-row justify-between">
          <View className="absolute left-6 right-6 top-3 h-0.5 bg-edge-light dark:bg-edge-dark" />
          {STEPS.map((step, idx) => {
            const isCompleted = currentStepIndex >= idx;
            const isCurrent = currentStepIndex === idx;
            return (
              <View key={step.status} className="flex-1 items-center">
                <View
                  className={`mb-1.5 h-6 w-6 items-center justify-center rounded-full ${
                    isCompleted
                      ? 'bg-brand dark:bg-brand-light'
                      : 'bg-edge-light dark:bg-edge-dark'
                  } ${isCurrent ? 'border-2 border-status-success' : ''}`}>
                  <ThemedText className="text-[10px] font-bold text-white">{idx + 1}</ThemedText>
                </View>
                <ThemedText
                  type="small"
                  className={`text-center text-[10px] ${
                    isCompleted
                      ? 'font-bold text-brand dark:text-brand-light'
                      : 'text-ink-muted dark:text-ink-mutedDark'
                  }`}>
                  {step.label}
                </ThemedText>
              </View>
            );
          })}
        </View>

        {/* Telemetry Box */}
        <View className="my-4 rounded-xl border border-edge-light bg-surface-input p-4 dark:border-edge-dark dark:bg-surface-inputDark">
          <ThemedText type="smallBold" themeColor="primary" className="text-[12px]">
            Real-Time Telemetry
          </ThemedText>
          <View className="mt-2 flex-row gap-4">
            <View className="flex-1">
              <ThemedText type="small" themeColor="textSecondary" className="text-[11px]">
                COORDINATES
              </ThemedText>
              <ThemedText type="code" className="mt-0.5 text-[12px]">
                {ride.currentLocation?.latitude !== undefined
                  ? ride.currentLocation.latitude.toFixed(4)
                  : '--'}
                ,{' '}
                {ride.currentLocation?.longitude !== undefined
                  ? ride.currentLocation.longitude.toFixed(4)
                  : '--'}
              </ThemedText>
            </View>
            <View className="flex-1">
              <ThemedText type="small" themeColor="textSecondary" className="text-[11px]">
                ESTIMATE
              </ThemedText>
              <ThemedText type="smallBold" className="mt-0.5">
                {ride.distanceKm} km • ~{ride.estimatedMinutes} min
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Driver Section */}
        <View className="my-2 flex-row items-center gap-4 border-b border-edge-light pb-4 dark:border-edge-dark">
          <View className="h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-brand-soft dark:bg-brand-softDark">
            <ThemedText type="smallBold" themeColor="primary" className="text-[15px]">
              {(ride.driverName || 'DR').slice(0, 2).toUpperCase()}
            </ThemedText>
          </View>
          <View className="flex-1">
            <ThemedText type="default" className="font-bold">
              {ride.driverName || 'Assigning certified driver...'}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Vehicle tier: {ride.vehicleType.toUpperCase()}
            </ThemedText>
          </View>
        </View>

        {/* Route Details */}
        <View className="my-2">
          <View className="flex-row items-center">
            <View className="h-2.5 w-2.5 rounded-full bg-status-success" />
            <ThemedText type="small" className="ml-2.5 flex-1">
              Pickup: {ride.pickupLocation.address}
            </ThemedText>
          </View>
          <View className="my-0.5 ml-1 h-3 w-0.5 bg-edge-light dark:bg-edge-dark" />
          <View className="flex-row items-center">
            <View className="h-2.5 w-2.5 rounded-[2px] bg-brand dark:bg-brand-light" />
            <ThemedText type="small" className="ml-2.5 flex-1">
              Dropoff: {ride.dropoffLocation.address}
            </ThemedText>
          </View>
        </View>

        {/* Action Controls */}
        <View className="mt-4 flex-row items-center justify-between">
          {ride.status !== 'completed' && ride.status !== 'cancelled' ? (
            confirmCancel ? (
              <View className="flex-row gap-1.5">
                <TouchableOpacity
                  className="rounded-[10px] bg-status-danger px-3 py-[9px] dark:bg-status-dangerDark"
                  onPress={async () => {
                    await onCancelRide(ride.id);
                    setConfirmCancel(false);
                  }}>
                  <ThemedText className="text-[12px] font-bold text-white">
                    Confirm Cancel
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  className="rounded-[10px] border border-edge-light px-2.5 py-[9px] dark:border-edge-dark"
                  onPress={() => setConfirmCancel(false)}>
                  <ThemedText type="small" className="text-[12px]">
                    Keep
                  </ThemedText>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                className="rounded-[10px] bg-status-dangerSoft px-3 py-[9px] dark:bg-status-dangerSoftDark"
                onPress={() => setConfirmCancel(true)}>
                <ThemedText themeColor="danger" className="text-[13px] font-bold">
                  Cancel Ride
                </ThemedText>
              </TouchableOpacity>
            )
          ) : (
            <View />
          )}

          <View className="flex-row gap-2">
            {onRefreshRide && (
              <TouchableOpacity
                className="rounded-[10px] border border-brand px-3 py-[9px] dark:border-brand-light"
                onPress={onRefreshRide}>
                <ThemedText type="smallBold" themeColor="primary" className="text-[13px]">
                  Refresh
                </ThemedText>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              className="rounded-[10px] bg-brand px-3.5 py-[9px] dark:bg-brand-light"
              onPress={onBackToBooking}>
              <ThemedText className="text-[13px] font-bold text-white">Book Another</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
      <View className="h-16" />
    </ScrollView>
  );
}
