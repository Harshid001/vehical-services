/**
 * Notifications feature service: REST operations and real-time alert listeners.
 */
import { NotificationItem } from '@/models';
import { apiClient } from '@/services/api.service';
import { socketService } from '@/services/socket.service';

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    return apiClient.requestJson<NotificationItem[]>('/notifications');
  },

  async markNotificationRead(id: string): Promise<boolean> {
    await apiClient.requestJson(`/notifications/${id}/read`, { method: 'PATCH' });
    return true;
  },

  onNotification(callback: (notif: NotificationItem) => void): () => void {
    return socketService.onNotification(callback);
  },
};
