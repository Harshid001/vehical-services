/**
 * Exposes useBookingController state and actions from shared application data to screen components.
 */
import { useAppDataContext } from '@/context/AppDataContext';

export function useBookingController() {
  const ctx = useAppDataContext();
  return {
    bookings: ctx.bookings,
    activeBookingsCount: ctx.activeBookingsCount,
    isLoading: ctx.bookingsLoading,
    error: ctx.bookingsError,
    fetchBookings: ctx.fetchBookings,
    createBooking: ctx.createBooking,
    cancelBooking: ctx.cancelBooking,
  };
}
