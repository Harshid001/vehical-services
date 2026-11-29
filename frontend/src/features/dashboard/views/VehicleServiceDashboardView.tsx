/**
 * Renders the VehicleServiceDashboardView interface and reports user actions through callback props.
 */
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Booking, Vehicle } from '@/models';

interface DashboardViewProps {
  vehicles: Vehicle[];
  bookings: Booking[];
  totalVehicles: number;
  vehiclesDueForService: number;
  activeBookingsCount: number;
  hasActiveRide?: boolean;
  onNavigateToServices?: () => void;
  onNavigateToVehicles?: () => void;
  onNavigateToBookings?: () => void;
  onNavigateToRide?: () => void;
  onAddVehiclePress?: () => void;
}

export function VehicleServiceDashboardView({
  vehicles,
  bookings,
  totalVehicles,
  vehiclesDueForService,
  activeBookingsCount,
  hasActiveRide,
  onNavigateToServices,
  onNavigateToVehicles,
  onNavigateToBookings,
  onNavigateToRide,
  onAddVehiclePress,
}: DashboardViewProps) {
  return (
    <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
      {/* Hero Banner */}
      <View className="relative mb-4 mt-2 overflow-hidden rounded-[20px] bg-brand-dark p-6 dark:bg-[#1D4ED8]">
        <View className="absolute -right-[35px] -top-[50px] h-[170px] w-[170px] rounded-full bg-white/[0.08]" />
        <ThemedText className="mb-1 text-[11px] font-bold tracking-[1.2px] text-[#BFDBFE]">
          DASHBOARD OVERVIEW
        </ThemedText>
        <ThemedText className="mb-1.5 text-[23px] font-extrabold leading-[28px] text-white">
          Garage & Ride Hub
        </ThemedText>
        <ThemedText className="text-[13px] leading-[19px] text-[#DBEAFE]">
          Track vehicle health, schedule certified maintenance, or request a ride in seconds.
        </ThemedText>

        <View className="mt-4 flex-row flex-wrap gap-2">
          <TouchableOpacity
            activeOpacity={0.85}
            className="rounded-[10px] bg-white px-3.5 py-2.5"
            onPress={onNavigateToServices}>
            <ThemedText className="text-[13px] font-bold text-brand-dark dark:text-[#1D4ED8]">
              Browse Services
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            className="rounded-[10px] border border-white/35 bg-white/15 px-3.5 py-2.5"
            onPress={onAddVehiclePress}>
            <ThemedText className="text-[13px] font-bold text-white">+ Add Vehicle</ThemedText>
          </TouchableOpacity>

          {onNavigateToRide && (
            <TouchableOpacity
              activeOpacity={0.85}
              className="rounded-[10px] border border-white/35 bg-white/15 px-3.5 py-2.5"
              onPress={onNavigateToRide}>
              <ThemedText className="text-[13px] font-bold text-white">
                {hasActiveRide ? 'Track Active Ride' : 'Request Ride'}
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Interactive Stats Row */}
      <View className="mb-4 flex-row gap-2">
        <TouchableOpacity activeOpacity={0.8} className="flex-1" onPress={onNavigateToVehicles}>
          <ThemedView
            type="backgroundElement"
            className="items-center overflow-hidden rounded-[14px] border border-edge-light px-2.5 py-3.5 dark:border-edge-dark">
            <View className="absolute left-0 right-0 top-0 h-[3px] bg-brand dark:bg-brand-light" />
            <ThemedText className="mt-0.5 text-[24px] font-extrabold leading-[30px]">
              {totalVehicles}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" className="mt-0.5 text-[11px]">
              Vehicles
            </ThemedText>
          </ThemedView>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} className="flex-1" onPress={onNavigateToVehicles}>
          <ThemedView
            type="backgroundElement"
            className="items-center overflow-hidden rounded-[14px] border border-edge-light px-2.5 py-3.5 dark:border-edge-dark">
            <View
              className={`absolute left-0 right-0 top-0 h-[3px] ${
                vehiclesDueForService > 0
                  ? 'bg-status-danger dark:bg-status-dangerDark'
                  : 'bg-status-success'
              }`}
            />
            <ThemedText
              themeColor={vehiclesDueForService > 0 ? 'danger' : 'success'}
              className="mt-0.5 text-[24px] font-extrabold leading-[30px]">
              {vehiclesDueForService}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" className="mt-0.5 text-[11px]">
              Service Due
            </ThemedText>
          </ThemedView>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} className="flex-1" onPress={onNavigateToBookings}>
          <ThemedView
            type="backgroundElement"
            className="items-center overflow-hidden rounded-[14px] border border-edge-light px-2.5 py-3.5 dark:border-edge-dark">
            <View className="absolute left-0 right-0 top-0 h-[3px] bg-status-success" />
            <ThemedText
              themeColor="primary"
              className="mt-0.5 text-[24px] font-extrabold leading-[30px]">
              {activeBookingsCount}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" className="mt-0.5 text-[11px]">
              Active Bookings
            </ThemedText>
          </ThemedView>
        </TouchableOpacity>
      </View>

      {/* Your Vehicles Section */}
      <View className="mb-2 mt-2 flex-row items-center justify-between">
        <ThemedText className="text-[17px] font-bold">Your Vehicles</ThemedText>
        {onNavigateToVehicles && (
          <TouchableOpacity onPress={onNavigateToVehicles}>
            <ThemedText type="smallBold" themeColor="primary">
              Manage Fleet &rarr;
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {vehicles.length === 0 ? (
        <ThemedView
          type="backgroundElement"
          className="mb-4 items-center rounded-2xl border border-edge-light p-6 dark:border-edge-dark">
          <ThemedText type="default" className="mb-1 font-semibold">
            No vehicles registered yet
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="mb-3 text-center">
            Add your car or motorcycle to track mileage and book service appointments.
          </ThemedText>
          <TouchableOpacity
            className="rounded-[10px] bg-brand-soft px-3.5 py-2 dark:bg-brand-softDark"
            onPress={onAddVehiclePress}>
            <ThemedText type="smallBold" themeColor="primary">
              + Register First Vehicle
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      ) : (
        vehicles.slice(0, 3).map((v) => {
          const isDue = v.status === 'service_due';
          return (
            <TouchableOpacity key={v.id} activeOpacity={0.85} onPress={onNavigateToVehicles}>
              <ThemedView
                type="backgroundElement"
                className="mb-2 rounded-[14px] border border-edge-light p-4 dark:border-edge-dark">
                <View className="flex-row items-start justify-between">
                  <View>
                    <ThemedText type="default" className="font-bold">
                      {v.year} {v.make} {v.model}
                    </ThemedText>
                    <ThemedText type="code" themeColor="textSecondary" className="mt-0.5 text-[12px]">
                      {v.licensePlate} • {v.type.toUpperCase()}
                    </ThemedText>
                  </View>
                  <View
                    className={`rounded-lg px-2.5 py-1 ${
                      isDue
                        ? 'bg-status-dangerSoft dark:bg-status-dangerSoftDark'
                        : 'bg-status-successSoft dark:bg-status-successSoftDark'
                    }`}>
                    <ThemedText
                      type="smallBold"
                      themeColor={isDue ? 'danger' : 'success'}
                      className="text-[11px]">
                      {isDue ? 'Service Due' : 'Operational'}
                    </ThemedText>
                  </View>
                </View>
                <View className="mt-3 flex-row justify-between border-t border-edge-light pt-2.5 dark:border-edge-dark">
                  <ThemedText type="small" themeColor="textSecondary">
                    Mileage: {v.mileage.toLocaleString()} km
                  </ThemedText>
                  {v.lastServiceDate && (
                    <ThemedText type="small" themeColor="textSecondary">
                      Last serviced: {v.lastServiceDate}
                    </ThemedText>
                  )}
                </View>
              </ThemedView>
            </TouchableOpacity>
          );
        })
      )}

      {/* Upcoming Appointments Section */}
      <View className="mb-2 mt-2 flex-row items-center justify-between">
        <ThemedText className="text-[17px] font-bold">Service Bookings</ThemedText>
        {onNavigateToBookings && (
          <TouchableOpacity onPress={onNavigateToBookings}>
            <ThemedText type="smallBold" themeColor="primary">
              View All &rarr;
            </ThemedText>
          </TouchableOpacity>
        )}
      </View>

      {bookings.length === 0 ? (
        <ThemedView
          type="backgroundElement"
          className="mb-4 items-center rounded-2xl border border-edge-light p-6 dark:border-edge-dark">
          <ThemedText type="default" className="mb-1 font-semibold">
            No service appointments scheduled
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" className="mb-3 text-center">
            Browse certified maintenance packages and reserve a convenient time slot.
          </ThemedText>
          <TouchableOpacity
            className="rounded-[10px] bg-brand-soft px-3.5 py-2 dark:bg-brand-softDark"
            onPress={onNavigateToServices}>
            <ThemedText type="smallBold" themeColor="primary">
              Explore Services
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      ) : (
        bookings.slice(0, 2).map((b) => (
          <TouchableOpacity key={b.id} activeOpacity={0.85} onPress={onNavigateToBookings}>
            <ThemedView
              type="backgroundElement"
              className="mb-2 rounded-[14px] border border-edge-light p-4 dark:border-edge-dark">
              <View className="flex-row justify-between">
                <ThemedText type="default" className="mr-2 flex-1 font-bold">
                  {b.serviceName}
                </ThemedText>
                <ThemedText type="smallBold" themeColor="primary">
                  ${b.estimatedCost.toFixed(2)}
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary" className="mt-0.5">
                {b.vehicleName} ({b.licensePlate})
              </ThemedText>
              <View className="mt-2.5 flex-row items-center justify-between">
                <ThemedText type="code" themeColor="textSecondary">
                  {b.date} at {b.timeSlot}
                </ThemedText>
                <ThemedText
                  type="smallBold"
                  themeColor={b.status === 'cancelled' ? 'danger' : 'success'}
                  className="text-[11px]">
                  {b.status.toUpperCase()}
                </ThemedText>
              </View>
            </ThemedView>
          </TouchableOpacity>
        ))
      )}
      <View className="h-16" />
    </ScrollView>
  );
}
