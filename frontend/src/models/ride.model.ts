import { Vehicle, VehicleType } from "./vehicle.model";

/**
 * Defines the ride model data shape used across the application.
 */
export type RideStatus = 'requested' | 'accepted' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';

export interface LocationPoint {
  address: string,
  latitude: number,
  longitude: number,
}

export interface Ride {
  id: string,
  riderId: string,
  riderName: string,
  driverId?: string | null,
  driverName?: string | null,
  pickupLocation: LocationPoint,
  dropoffLocation: LocationPoint,
  currentLocation?: LocationPoint,
  vehicleType: VehicleType
  status: RideStatus;
  fare: number;
  distanceKm: number;
  estimatedMinutes: number;
  createdAt: string;
}

export interface RequestRideDTO {
  pickupLocation: LocationPoint;
  dropoffLocation: LocationPoint;
  vehicleType: VehicleType;
}
