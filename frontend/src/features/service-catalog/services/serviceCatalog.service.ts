/**
 * Service Catalog feature service: fetches packages and applies category/search filtering.
 */
import { ServiceCategory, ServiceItem } from '@/models';
import { apiClient } from '@/services/api.service';

export const serviceCatalogService = {
  async getServices(): Promise<ServiceItem[]> {
    return apiClient.requestJson<ServiceItem[]>('/services');
  },

  filterServices(
    services: ServiceItem[],
    selectedCategory: ServiceCategory | 'all',
    searchQuery: string
  ): ServiceItem[] {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((srv) => {
      const matchesCategory = selectedCategory === 'all' || srv.category === selectedCategory;
      const matchesSearch =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  },
};
