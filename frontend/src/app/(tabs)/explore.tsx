/**
 * Explore route composing the service catalog feature with vehicles and bookings.
 */
import React from 'react';
import { SafeAreaView } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { useBookingController } from '@/features/bookings';
import { ServiceCatalogView, useServiceCatalogController } from '@/features/service-catalog';
import { useVehicleController } from '@/features/vehicles';

// Connect service search and category controls to the shared booking and vehicle state.
export default function ExploreScreen() {
  const serviceCtrl = useServiceCatalogController();
  const vehicleCtrl = useVehicleController();
  const bookingCtrl = useBookingController();

  return (
    <ThemedView className="flex-1 items-center">
      <SafeAreaView className="w-full max-w-content flex-1 pt-[10px] ios:pb-[58px] android:pb-[88px] android:pt-[35px] web:pb-2 web:pt-[76px]">
        <ServiceCatalogView
          services={serviceCtrl.filteredServices}
          vehicles={vehicleCtrl.vehicles}
          selectedCategory={serviceCtrl.selectedCategory}
          onSelectCategory={serviceCtrl.setSelectedCategory}
          searchQuery={serviceCtrl.searchQuery}
          onSearchChange={serviceCtrl.setSearchQuery}
          isLoading={serviceCtrl.isLoading}
          onBookService={bookingCtrl.createBooking}
        />
      </SafeAreaView>
    </ThemedView>
  );
}
