/**
 * Exposes useServiceCatalogController state and actions from shared application data to screen components.
 */
import { useAppDataContext } from '@/context/AppDataContext';

export function useServiceCatalogController() {
  const ctx = useAppDataContext();
  return {
    services: ctx.services,
    filteredServices: ctx.filteredServices,
    selectedCategory: ctx.selectedCategory,
    setSelectedCategory: ctx.setSelectedCategory,
    searchQuery: ctx.searchQuery,
    setSearchQuery: ctx.setSearchQuery,
    isLoading: ctx.servicesLoading,
    refreshServices: ctx.refreshServices,
  };
}
