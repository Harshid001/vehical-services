/**
 * Home route composing feature views and controllers inside the main dashboard shell.
 */
import React, { useState } from 'react';
import { SafeAreaView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedView } from '@/components/themed-view';
import { AuthModalView, useAuthController } from '@/features/auth';
import { BookingHistoryView, useBookingController } from '@/features/bookings';
import {
  DashboardHeader,
  DashboardTabBar,
  DashboardTabKey,
  VehicleServiceDashboardView,
  dashboardService,
} from '@/features/dashboard';
import { NotificationModalView, useNotificationController } from '@/features/notifications';
import { RideBookingView, RideTrackingView, useRideController } from '@/features/rides';
import { VehicleListView, useVehicleController } from '@/features/vehicles';

// Compose dashboard tabs by wiring shared feature controllers into focused presentation views.
export default function HomeScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTabKey>('dashboard');
  const [addVehicleModalVisible, setAddVehicleModalVisible] = useState(false);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const authCtrl = useAuthController();
  const rideCtrl = useRideController();
  const notifCtrl = useNotificationController();
  const vehicleCtrl = useVehicleController();
  const bookingCtrl = useBookingController();

  const userMeta = dashboardService.buildUserHeaderMeta(authCtrl.user);
  const tabs = dashboardService.buildDashboardTabs({
    hasActiveRide: !!rideCtrl.activeRide,
    totalVehicles: vehicleCtrl.totalVehicles,
    bookingsCount: bookingCtrl.bookings.length,
  });

  return (
    <ThemedView className="flex-1 items-center">
      <SafeAreaView className="w-full max-w-content flex-1 pt-[10px] ios:pb-[58px] android:pb-[88px] android:pt-[35px] web:pb-2 web:pt-[76px]">
        <DashboardHeader
          userMeta={userMeta}
          unreadCount={notifCtrl.unreadCount}
          onOpenNotifications={() => setNotifModalVisible(true)}
          onOpenProfile={() => setAuthModalVisible(true)}
        />

        <DashboardTabBar tabs={tabs} activeTab={activeTab} onSelectTab={setActiveTab} />

        {/* View Contents */}
        <View className="flex-1">
          {activeTab === 'dashboard' && (
            <VehicleServiceDashboardView
              vehicles={vehicleCtrl.vehicles}
              bookings={bookingCtrl.bookings}
              totalVehicles={vehicleCtrl.totalVehicles}
              vehiclesDueForService={vehicleCtrl.vehiclesDueForService}
              activeBookingsCount={bookingCtrl.activeBookingsCount}
              hasActiveRide={!!rideCtrl.activeRide}
              onNavigateToServices={() => router.push('/explore')}
              onNavigateToVehicles={() => setActiveTab('vehicles')}
              onNavigateToBookings={() => setActiveTab('appointments')}
              onNavigateToRide={() => setActiveTab(rideCtrl.activeRide ? 'tracking' : 'rides')}
              onAddVehiclePress={() => {
                setActiveTab('vehicles');
                setAddVehicleModalVisible(true);
              }}
            />
          )}

          {activeTab === 'rides' && (
            <RideBookingView
              onRequestRide={rideCtrl.requestRide}
              isLoading={rideCtrl.isLoading}
              error={rideCtrl.error}
              hasActiveRide={!!rideCtrl.activeRide}
              onViewActiveRide={() => setActiveTab('tracking')}
            />
          )}

          {activeTab === 'tracking' && (
            <RideTrackingView
              ride={rideCtrl.activeRide}
              onCancelRide={rideCtrl.cancelRide}
              onBackToBooking={() => setActiveTab('rides')}
              onRefreshRide={rideCtrl.refreshRides}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehicleListView
              vehicles={vehicleCtrl.vehicles}
              isLoading={vehicleCtrl.isLoading}
              error={vehicleCtrl.error}
              onAddVehicle={vehicleCtrl.addVehicle}
              onRemoveVehicle={vehicleCtrl.removeVehicle}
              modalVisible={addVehicleModalVisible}
              onCloseModal={() => setAddVehicleModalVisible(false)}
              onOpenModal={() => setAddVehicleModalVisible(true)}
            />
          )}

          {activeTab === 'appointments' && (
            <BookingHistoryView
              bookings={bookingCtrl.bookings}
              isLoading={bookingCtrl.isLoading}
              onCancelBooking={bookingCtrl.cancelBooking}
              onBrowseServices={() => router.push('/explore')}
            />
          )}
        </View>

        {/* User Profile / Sign Out Modal */}
        <AuthModalView
          visible={authModalVisible}
          onClose={() => setAuthModalVisible(false)}
          onLogin={authCtrl.login}
          onRegister={authCtrl.register}
          currentUser={authCtrl.user}
          onLogout={() => {
            authCtrl.logout();
            router.replace('/login');
          }}
        />

        {/* Notification Drawer Modal */}
        <NotificationModalView
          visible={notifModalVisible}
          onClose={() => setNotifModalVisible(false)}
          notifications={notifCtrl.notifications}
          onMarkRead={notifCtrl.markAsRead}
          onMarkAllRead={notifCtrl.markAllAsRead}
          onRefresh={notifCtrl.refreshNotifications}
        />
      </SafeAreaView>
    </ThemedView>
  );
}
