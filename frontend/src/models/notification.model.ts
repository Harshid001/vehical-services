/**
 * Defines the notification model data shape used across the application.
 */
export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ride_status' | 'booking_status' | 'system' | 'promotion';
  isRead: boolean;
  createdAt: string;
}
