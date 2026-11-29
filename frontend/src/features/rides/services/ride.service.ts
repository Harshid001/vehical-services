/**
 * Rides feature service: REST operations and real-time socket subscriptions for rides.
 */
import { RequestRideDTO, Ride } from '@/models';
import { apiClient } from '@/services/api.service';
import { socketService } from '@/services/socket.service';

export const rideService = {
  async requestRide(dto: RequestRideDTO): Promise<Ride> {
    return apiClient.requestJson<Ride>('/rides/request', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  async getRides(): Promise<Ride[]> {
    return apiClient.requestJson<Ride[]>('/rides');
  },

  async getRideById(id: string): Promise<Ride | null> {
    return apiClient.requestJson<Ride | null>(`/rides/${id}`);
  },

  async updateRideStatus(id: string, status: Ride['status']): Promise<Ride | null> {
    return apiClient.requestJson<Ride | null>(`/rides/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  joinRide(rideId: string) {
    socketService.joinRide(rideId);
  },

  leaveRide(rideId: string) {
    socketService.leaveRide(rideId);
  },

  onLocationUpdate(callback: (data: { rideId: string; currentLocation: any }) => void): () => void {
    return socketService.onLocationUpdate(callback);
  },

  onStatusChange(
    callback: (data: { rideId: string; status: any; driverName?: string }) => void
  ): () => void {
    return socketService.onStatusChange(callback);
  },
};
