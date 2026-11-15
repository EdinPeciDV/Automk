import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createLead, getBrands, getCarById, getCars, getCarsPage, getStats, serializeFilters
} from './client.js';

export const queryKeys = {
  brands: ['brands'],
  cars: (filters = {}) => ['cars', serializeFilters(filters)],
  carsPage: (filters = {}) => ['carsPage', serializeFilters(filters)],
  car: id => ['car', String(id)],
  stats: ['stats']
};

export const brandsQuery = () => ({ queryKey: queryKeys.brands, queryFn: ({ signal }) => getBrands({ signal }) });
export const carsQuery = (filters = {}) => ({ queryKey: queryKeys.cars(filters), queryFn: ({ signal }) => getCars(filters, { signal }) });
export const statsQuery = () => ({ queryKey: queryKeys.stats, queryFn: ({ signal }) => getStats({ signal }) });

export function useBrands() {
  return useQuery(brandsQuery());
}

/** The full non-sold set is `useCars()`; it is shared by every consumer through the cache. */
export function useCars(filters = {}) {
  return useQuery(carsQuery(filters));
}

/** Paginated variant ({ items, total } from X-Total-Count). */
export function useCarsPage(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.carsPage(filters),
    queryFn: ({ signal }) => getCarsPage(filters, { signal }),
    placeholderData: prev => prev,
    ...options
  });
}

export function useCar(id) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: queryKeys.car(id),
    queryFn: ({ signal }) => getCarById(id, { signal }),
    enabled: Boolean(id),
    placeholderData: () => {
      for (const [, data] of qc.getQueriesData({ queryKey: ['cars'] })) {
        const hit = Array.isArray(data) ? data.find(c => c.id === id) : null;
        if (hit) return hit;
      }
      return undefined;
    }
  });
}

export function useStats() {
  return useQuery(statsQuery());
}

export function useCreateLead() {
  return useMutation({ mutationFn: lead => createLead(lead), retry: false });
}
