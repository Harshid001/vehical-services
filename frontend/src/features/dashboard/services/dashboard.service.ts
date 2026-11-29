/**
 * Dashboard presentation helpers for user badge formatting and top-level tab definitions.
 */
import { UserProfile } from '@/models';

export type DashboardTabKey = 'dashboard' | 'rides' | 'tracking' | 'vehicles' | 'appointments';

export interface DashboardTabItem {
  key: DashboardTabKey;
  label: string;
}

export interface UserHeaderMeta {
  firstName: string;
  initials: string;
  roleLabel: string;
}

export const dashboardService = {
  buildUserHeaderMeta(user: UserProfile | null): UserHeaderMeta {
    const fullName = user?.name || 'User';
    const firstName = fullName.split(' ')[0] || 'User';
    const initials =
      fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'U';
    const roleLabel = (user?.role === 'rider' ? 'user' : user?.role || 'user').toUpperCase();

    return { firstName, initials, roleLabel };
  },

  buildDashboardTabs(params: {
    hasActiveRide: boolean;
    totalVehicles: number;
    bookingsCount: number;
  }): DashboardTabItem[] {
    return [
      { key: 'dashboard', label: 'Dashboard' },
      { key: 'rides', label: 'Book Ride' },
      { key: 'tracking', label: params.hasActiveRide ? 'Tracking (Live)' : 'Tracking' },
      { key: 'vehicles', label: `Fleet (${params.totalVehicles})` },
      { key: 'appointments', label: `Bookings (${params.bookingsCount})` },
    ];
  },
};
