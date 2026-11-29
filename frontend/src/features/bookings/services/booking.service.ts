/**
 * Bookings feature service: REST operations for garage service appointments.
 */
import { Booking, CreateBookingDTO } from '@/models';
import { apiClient } from '@/services/api.service';

export const bookingService = {
  async getBookings(): Promise<Booking[]> {
    return apiClient.requestJson<Booking[]>('/bookings');
  },

  async createBooking(dto: CreateBookingDTO): Promise<Booking> {
    return apiClient.requestJson<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  async cancelBooking(id: string): Promise<boolean> {
    await apiClient.requestJson(`/bookings/${id}/cancel`, { method: 'PATCH' });
    return true;
  },
};
