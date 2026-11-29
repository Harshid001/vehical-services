/**
 * Vehicles feature service: REST operations for managing user vehicles.
 */
import { CreateVehicleDTO, Vehicle } from '@/models';
import { apiClient } from '@/services/api.service';

export const vehicleService = {
  async getVehicles(): Promise<Vehicle[]> {
    return apiClient.requestJson<Vehicle[]>('/vehicles');
  },

  async addVehicle(data: CreateVehicleDTO): Promise<Vehicle> {
    return apiClient.requestJson<Vehicle>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteVehicle(id: string): Promise<boolean> {
    await apiClient.requestJson(`/vehicles/${id}`, { method: 'DELETE' });
    return true;
  },
};
