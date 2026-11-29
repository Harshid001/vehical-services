/**
 * Defines the vehicle model data shape used across the application.
 */
export type VehicleType = 'sedan' | 'suv' | 'truck' | 'hatchback' | 'motorcycle' | 'electric';

export type ServiceStatus = 'active' | 'in_service' | 'service_due';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  type: VehicleType;
  mileage: number;
  lastServiceDate?: string;
  status: ServiceStatus;
  ownerName?: string;
  ownerPhone?: string;
}

export type CreateVehicleDTO = Omit<Vehicle, 'id'>;
export type UpdateVehicleDTO = Partial<CreateVehicleDTO>;
