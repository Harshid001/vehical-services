/**
 * Renders the RideBookingView interface and reports user actions through callback props.
 */
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { RequestRideDTO } from '@/models';

interface RideBookingViewProps {
  onRequestRide: (dto: RequestRideDTO) => Promise<any>;
  isLoading: boolean;
  error?: string | null;
  onViewActiveRide?: () => void;
  hasActiveRide: boolean;
}

const VEHICLE_OPTIONS: {
  type: 'standard' | 'premium' | 'suv' | 'bike';
  label: string;
  desc: string;
  rate: string;
  eta: string;
}[] = [
  { type: 'standard', label: 'Standard', desc: 'Everyday sedan', rate: '$15 - $22', eta: '3 min' },
  { type: 'premium', label: 'Comfort', desc: 'Spacious & quiet', rate: '$25 - $35', eta: '5 min' },
  { type: 'suv', label: 'XL SUV', desc: 'Up to 6 seats', rate: '$30 - $45', eta: '7 min' },
  { type: 'bike', label: 'Moto Rapid', desc: 'Quick solo ride', rate: '$8 - $12', eta: '2 min' },
];

export function RideBookingView({
  onRequestRide,
  isLoading,
  error,
  onViewActiveRide,
  hasActiveRide,
}: RideBookingViewProps) {
  const theme = useTheme();
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [vehicleType, setVehicleType] = useState<'standard' | 'premium' | 'suv' | 'bike'>('standard');
  const [focused, setFocused] = useState<'pickup' | 'dropoff' | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleSwap = () => {
    setPickup(dropoff);
    setDropoff(pickup);
  };

  const handleBook = async () => {
    setFeedback(null);
    if (pickup.trim().length < 3 || dropoff.trim().length < 3) {
      setFeedback({
        type: 'error',
        text: 'Please enter valid pickup and dropoff addresses (min 3 characters).',
      });
      return;
    }

    const ride = await onRequestRide({
      pickupLocation: {
        address: pickup.trim(),
        latitude: 37.7749,
        longitude: -122.4194,
      },
      dropoffLocation: {
        address: dropoff.trim(),
        latitude: 37.7833,
        longitude: -122.4167,
      },
      vehicleType,
    });

    if (ride) {
      setFeedback({ type: 'success', text: 'Ride requested! Opening live tracking...' });
      setPickup('');
      setDropoff('');
      if (onViewActiveRide) onViewActiveRide();
    } else {
      setFeedback({ type: 'error', text: error || 'Could not request ride. Please try again.' });
    }
  };

  const activeFeedback = feedback || (error ? { type: 'error' as const, text: error } : null);

  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      {hasActiveRide && (
        <TouchableOpacity
          activeOpacity={0.85}
          className="my-2 flex-row items-center justify-between rounded-[14px] bg-brand p-4 dark:bg-brand-light"
          onPress={onViewActiveRide}>
          <View>
            <ThemedText type="smallBold" className="text-white">
              Live Ride in Progress
            </ThemedText>
            <ThemedText type="small" className="text-[12px] text-[#DBEAFE]">
              Tap to view real-time ride tracking
            </ThemedText>
          </View>
          <ThemedText type="smallBold" className="text-white">
            TRACK &rarr;
          </ThemedText>
        </TouchableOpacity>
      )}

      {/* Booking Form Card */}
      <ThemedView
        type="backgroundElement"
        className="mt-2 rounded-[18px] border border-edge-light p-6 dark:border-edge-dark">
        <ThemedText className="mb-1 text-[20px] font-bold">Book a Ride</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" className="mb-4">
          Enter your pickup and destination to dispatch a ride
        </ThemedText>

        {activeFeedback && (
          <View
            className={`mb-2 rounded-[10px] border p-2.5 ${
              activeFeedback.type === 'error'
                ? 'border-status-danger bg-status-dangerSoft dark:border-status-dangerDark dark:bg-status-dangerSoftDark'
                : 'border-status-success bg-status-successSoft dark:bg-status-successSoftDark'
            }`}>
            <ThemedText
              type="small"
              themeColor={activeFeedback.type === 'error' ? 'danger' : 'success'}
              className="font-medium">
              {activeFeedback.text}
            </ThemedText>
          </View>
        )}

        {/* Route Inputs with Connector */}
        <View className="mb-1.5 flex-row items-center justify-between">
          <ThemedText
            type="smallBold"
            themeColor="textSecondary"
            className="mb-1.5 mt-1 text-[11px] tracking-[0.8px]">
            ROUTE DETAILS
          </ThemedText>
          <TouchableOpacity
            onPress={handleSwap}
            className="rounded-lg bg-brand-soft px-2.5 py-1 dark:bg-brand-softDark">
            <ThemedText type="smallBold" themeColor="primary" className="text-[11px]">
              Swap Route
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View
          className={`flex-row items-center rounded-xl border-[1.5px] bg-surface-input px-3 dark:bg-surface-inputDark ${
            focused === 'pickup'
              ? 'border-brand dark:border-brand-light'
              : 'border-edge-light dark:border-edge-dark'
          }`}>
          <View className="mr-2.5 h-2.5 w-2.5 rounded-full bg-status-success" />
          <TextInput
            className="h-11 flex-1 text-[14px] text-ink-light dark:text-ink-dark"
            placeholder="Enter pickup address"
            placeholderTextColor={theme.textSecondary}
            onFocus={() => setFocused('pickup')}
            onBlur={() => setFocused(null)}
            value={pickup}
            onChangeText={setPickup}
          />
        </View>

        <View className="ml-[17px] h-3 w-0.5 bg-edge-light dark:bg-edge-dark" />

        <View
          className={`flex-row items-center rounded-xl border-[1.5px] bg-surface-input px-3 dark:bg-surface-inputDark ${
            focused === 'dropoff'
              ? 'border-brand dark:border-brand-light'
              : 'border-edge-light dark:border-edge-dark'
          }`}>
          <View className="mr-2.5 h-2.5 w-2.5 rounded-[2px] bg-brand dark:bg-brand-light" />
          <TextInput
            className="h-11 flex-1 text-[14px] text-ink-light dark:text-ink-dark"
            placeholder="Where are you heading?"
            placeholderTextColor={theme.textSecondary}
            onFocus={() => setFocused('dropoff')}
            onBlur={() => setFocused(null)}
            value={dropoff}
            onChangeText={setDropoff}
          />
        </View>

        {/* Vehicle Type Selection */}
        <ThemedText
          type="smallBold"
          themeColor="textSecondary"
          className="mb-1.5 mt-4 text-[11px] tracking-[0.8px]">
          SELECT RIDE TIER
        </ThemedText>
        <View className="my-2 gap-2">
          {VEHICLE_OPTIONS.map((opt) => {
            const isSelected = vehicleType === opt.type;
            return (
              <TouchableOpacity
                key={opt.type}
                activeOpacity={0.85}
                className={`flex-row items-center justify-between rounded-xl border-[1.5px] p-3 ${
                  isSelected
                    ? 'border-brand bg-brand-soft dark:border-brand-light dark:bg-brand-softDark'
                    : 'border-edge-light bg-surface-input dark:border-edge-dark dark:bg-surface-inputDark'
                }`}
                onPress={() => setVehicleType(opt.type)}>
                <View className="flex-row items-center gap-2.5">
                  <View
                    className={`h-[18px] w-[18px] items-center justify-center rounded-full border-[1.5px] ${
                      isSelected
                        ? 'border-brand dark:border-brand-light'
                        : 'border-ink-muted dark:border-ink-mutedDark'
                    }`}>
                    {isSelected && (
                      <View className="h-[9px] w-[9px] rounded-full bg-brand dark:bg-brand-light" />
                    )}
                  </View>
                  <View>
                    <ThemedText
                      type="smallBold"
                      className={isSelected ? 'text-brand dark:text-brand-light' : undefined}>
                      {opt.label}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary" className="text-[12px]">
                      {opt.desc}
                    </ThemedText>
                  </View>
                </View>
                <View className="items-end">
                  <ThemedText
                    type="smallBold"
                    className={isSelected ? 'text-brand dark:text-brand-light' : undefined}>
                    {opt.rate}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary" className="text-[11px]">
                    ETA {opt.eta}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Request Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          className={`mt-4 items-center rounded-xl bg-status-success py-3.5 ${
            isLoading ? 'opacity-65' : ''
          }`}
          disabled={isLoading}
          onPress={handleBook}>
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <ThemedText className="text-[15px] font-bold text-white">
              Confirm Ride Request
            </ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
      <View className="h-16" />
    </ScrollView>
  );
}
