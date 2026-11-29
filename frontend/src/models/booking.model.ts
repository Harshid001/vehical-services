/**
 * Defines the booking model data shape used across the application.
 */
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  licensePlate: string;
  serviceId: string;
  serviceName: string;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  estimatedCost: number;
  notes?: string;
  createdAt: string;
}

export interface CreateBookingDTO {
  vehicleId: string;
  serviceId: string;
  date: string;
  timeSlot: string;
  notes?: string;
}
