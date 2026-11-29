/**
 * Defines the service model data shape used across the application.
 */
export type ServiceCategory = 'maintenance' | 'repair' | 'inspection' | 'detailing' | 'tires';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  durationMinutes: number;
  recommendedIntervalKm?: number;
  recommendedIntervalMonths?: number;
  iconName?: string;
  isPopular?: boolean;
}

export type CreateServiceDTO = Omit<ServiceItem, 'id'>;