/**
 * Exposes useNotificationController state and actions from shared application data to screen components.
 */
import { useAppDataContext } from '@/context/AppDataContext';

export function useNotificationController() {
  const ctx = useAppDataContext();
  return {
    notifications: ctx.notifications,
    unreadCount: ctx.unreadCount,
    markAsRead: ctx.markAsRead,
    markAllAsRead: ctx.markAllAsRead,
    refreshNotifications: ctx.refreshNotifications,
  };
}
