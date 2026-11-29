/**
 * Exposes useRideController state and actions from shared application data to screen components.
 */
import { useAppDataContext } from '@/context/AppDataContext';

export function useRideController() {
  const ctx = useAppDataContext();
  return {
    rides: ctx.rides,
    activeRide: ctx.activeRide,
    isLoading: ctx.ridesLoading,
    error: ctx.ridesError,
    requestRide: ctx.requestRide,
    cancelRide: ctx.cancelRide,
    refreshRides: ctx.refreshRides,
  };
}
