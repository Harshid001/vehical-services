/**
 * Application-wide state provider coordinating vehicles, service catalog, bookings, rides, and notifications.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Booking,
  CreateBookingDTO,
  CreateVehicleDTO,
  NotificationItem,
  RequestRideDTO,
  Ride,
  ServiceCategory,
  ServiceItem,
  Vehicle,
} from '@/models';
import { useAuthContext } from '@/context/AuthContext';
import { bookingService } from '@/features/bookings/services/booking.service';
import { notificationService } from '@/features/notifications/services/notification.service';
import { rideService } from '@/features/rides/services/ride.service';
import { serviceCatalogService } from '@/features/service-catalog/services/serviceCatalog.service';
import { vehicleService } from '@/features/vehicles/services/vehicle.service';
import { socketService } from '@/services/socket.service';

interface AppDataContextValue {
  // Vehicles
  vehicles: Vehicle[];
  vehiclesLoading: boolean;
  vehiclesError: string | null;
  totalVehicles: number;
  vehiclesDueForService: number;
  fetchVehicles: () => Promise<void>;
  addVehicle: (dto: CreateVehicleDTO) => Promise<Vehicle | null>;
  removeVehicle: (id: string) => Promise<boolean>;

  // Services
  services: ServiceItem[];
  filteredServices: ServiceItem[];
  selectedCategory: ServiceCategory | 'all';
  setSelectedCategory: (cat: ServiceCategory | 'all') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  servicesLoading: boolean;
  refreshServices: () => Promise<void>;

  // Bookings
  bookings: Booking[];
  activeBookingsCount: number;
  bookingsLoading: boolean;
  bookingsError: string | null;
  fetchBookings: () => Promise<void>;
  createBooking: (dto: CreateBookingDTO) => Promise<Booking | null>;
  cancelBooking: (id: string) => Promise<boolean>;

  // Rides
  rides: Ride[];
  activeRide: Ride | null;
  ridesLoading: boolean;
  ridesError: string | null;
  requestRide: (dto: RequestRideDTO) => Promise<Ride | null>;
  cancelRide: (rideId: string) => Promise<boolean>;
  refreshRides: () => Promise<void>;

  // Notifications
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

// Keep server-backed data in one provider so tab screens share the same lists and updates.
const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthContext();

  // Vehicles state
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);
  const [vehiclesError, setVehiclesError] = useState<string | null>(null);

  // Services state
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [servicesLoading, setServicesLoading] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  // Rides state
  const [rides, setRides] = useState<Ride[]>([]);
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [ridesLoading, setRidesLoading] = useState(false);
  const [ridesError, setRidesError] = useState<string | null>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const fetchVehicles = useCallback(async () => {
    setVehiclesLoading(true);
    setVehiclesError(null);
    try {
      const data = await vehicleService.getVehicles();
      setVehicles(data);
    } catch (err: any) {
      setVehiclesError(err?.message || 'Failed to load vehicles');
    } finally {
      setVehiclesLoading(false);
    }
  }, []);

  const refreshServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const data = await serviceCatalogService.getServices();
      setServices(data);
    } catch {
      // Handled gracefully
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const data = await bookingService.getBookings();
      setBookings(data);
    } catch (err: any) {
      setBookingsError(err?.message || 'Failed to load bookings');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  const refreshRides = useCallback(async () => {
    setRidesLoading(true);
    setRidesError(null);
    try {
      const data = await rideService.getRides();
      setRides(data);
      const active = data.find((r) => r.status !== 'completed' && r.status !== 'cancelled') || null;
      setActiveRide(active);
      if (active) {
        rideService.joinRide(active.id);
      }
    } catch (err: any) {
      setRidesError(err?.message || 'Failed to fetch rides');
    } finally {
      setRidesLoading(false);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const list = await notificationService.getNotifications();
      setNotifications(list);
    } catch {
      // Ignore silent background notification poll failure
    }
  }, []);

  // Load account-scoped data after sign-in and subscribe to live ride and notification events.
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setVehicles([]);
      setServices([]);
      setBookings([]);
      setRides([]);
      setActiveRide(null);
      setNotifications([]);
      return;
    }

    socketService.joinUser(user.id);
    fetchVehicles();
    refreshServices();
    fetchBookings();
    refreshRides();
    refreshNotifications();

    const offLoc = rideService.onLocationUpdate(({ rideId, currentLocation }) => {
      setActiveRide((prev) => (prev && prev.id === rideId ? { ...prev, currentLocation } : prev));
    });

    const offStatus = rideService.onStatusChange(({ rideId, status, driverName }) => {
      setActiveRide((prev) => {
        if (!prev || prev.id !== rideId) return prev;
        if (status === 'completed' || status === 'cancelled') return null;
        return { ...prev, status, driverName: driverName || prev.driverName };
      });
      setRides((prev) =>
        prev.map((r) =>
          r.id === rideId ? { ...r, status, driverName: driverName || r.driverName } : r
        )
      );
    });

    const offNotif = notificationService.onNotification((newNotif: NotificationItem) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === newNotif.id)) return prev;
        return [newNotif, ...prev];
      });
    });

    return () => {
      offLoc();
      offStatus();
      offNotif();
    };
  }, [
    isAuthenticated,
    user,
    fetchVehicles,
    refreshServices,
    fetchBookings,
    refreshRides,
    refreshNotifications,
  ]);

  const addVehicle = useCallback(async (dto: CreateVehicleDTO): Promise<Vehicle | null> => {
    setVehiclesError(null);
    try {
      const created = await vehicleService.addVehicle(dto);
      setVehicles((prev) => [created, ...prev]);
      return created;
    } catch (err: any) {
      setVehiclesError(err?.message || 'Failed to add vehicle');
      return null;
    }
  }, []);

  const removeVehicle = useCallback(async (id: string): Promise<boolean> => {
    setVehiclesError(null);
    try {
      const success = await vehicleService.deleteVehicle(id);
      if (success) {
        setVehicles((prev) => prev.filter((v) => v.id !== id));
      }
      return success;
    } catch (err: any) {
      setVehiclesError(err?.message || 'Failed to delete vehicle');
      return false;
    }
  }, []);

  const createBooking = useCallback(async (dto: CreateBookingDTO): Promise<Booking | null> => {
    setBookingsError(null);
    try {
      const created = await bookingService.createBooking(dto);
      setBookings((prev) => [created, ...prev]);
      return created;
    } catch (err: any) {
      setBookingsError(err?.message || 'Failed to create booking');
      return null;
    }
  }, []);

  const cancelBooking = useCallback(async (id: string): Promise<boolean> => {
    setBookingsError(null);
    try {
      const success = await bookingService.cancelBooking(id);
      if (success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
        );
      }
      return success;
    } catch (err: any) {
      setBookingsError(err?.message || 'Failed to cancel booking');
      return false;
    }
  }, []);

  const requestRide = useCallback(async (dto: RequestRideDTO): Promise<Ride | null> => {
    setRidesLoading(true);
    setRidesError(null);
    try {
      const ride = await rideService.requestRide(dto);
      setActiveRide(ride);
      setRides((prev) => [ride, ...prev]);
      rideService.joinRide(ride.id);
      return ride;
    } catch (err: any) {
      setRidesError(err?.message || 'Failed to request ride');
      return null;
    } finally {
      setRidesLoading(false);
    }
  }, []);

  const cancelRide = useCallback(async (rideId: string): Promise<boolean> => {
    setRidesError(null);
    try {
      const updated = await rideService.updateRideStatus(rideId, 'cancelled');
      if (updated) {
        setActiveRide(null);
        setRides((prev) =>
          prev.map((r) => (r.id === rideId ? { ...r, status: 'cancelled' } : r))
        );
        rideService.leaveRide(rideId);
        return true;
      }
      return false;
    } catch (err: any) {
      setRidesError(err?.message || 'Failed to cancel ride');
      return false;
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationService.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // Ignore
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(
      unread.map((n) => notificationService.markNotificationRead(n.id).catch(() => false))
    );
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [notifications]);

  // Derive display values from source state so callers do not need to duplicate filtering rules.
  const filteredServices = useMemo(
    () => serviceCatalogService.filterServices(services, selectedCategory, searchQuery),
    [services, selectedCategory, searchQuery]
  );

  const vehiclesDueForService = useMemo(
    () => vehicles.filter((v) => v.status === 'service_due').length,
    [vehicles]
  );

  const activeBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed' || b.status === 'in_progress').length,
    [bookings]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  return (
    <AppDataContext.Provider
      value={{
        vehicles,
        vehiclesLoading,
        vehiclesError,
        totalVehicles: vehicles.length,
        vehiclesDueForService,
        fetchVehicles,
        addVehicle,
        removeVehicle,
        services,
        filteredServices,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        servicesLoading,
        refreshServices,
        bookings,
        activeBookingsCount,
        bookingsLoading,
        bookingsError,
        fetchBookings,
        createBooking,
        cancelBooking,
        rides,
        activeRide,
        ridesLoading,
        ridesError,
        requestRide,
        cancelRide,
        refreshRides,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppDataContext(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppDataContext must be used within AppDataProvider');
  }
  return ctx;
}
