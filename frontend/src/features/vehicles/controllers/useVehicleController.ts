/**
 * Exposes useVehicleController state and actions from shared application data to screen components.
 */
import { useAppDataContext } from '@/context/AppDataContext';

export function useVehicleController() {
  const ctx = useAppDataContext();
  return {
    vehicles: ctx.vehicles,
    isLoading: ctx.vehiclesLoading,
    error: ctx.vehiclesError,
    vehiclesDueForService: ctx.vehiclesDueForService,
    totalVehicles: ctx.totalVehicles,
    fetchVehicles: ctx.fetchVehicles,
    addVehicle: ctx.addVehicle,
    removeVehicle: ctx.removeVehicle,
  };
}
