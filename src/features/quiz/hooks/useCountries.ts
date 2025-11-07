import { useQuery } from '@tanstack/react-query';
import { countryApi } from '../api';

export const useCountries = () => {
  return useQuery({
    queryKey: ['countries'],
    queryFn: countryApi.getAllCountries,
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    retry: 3,
    refetchOnWindowFocus: false,
  });
};

export const useCountriesByRegion = (region: string) => {
  return useQuery({
    queryKey: ['countries', 'region', region],
    queryFn: () => countryApi.getCountriesByRegion(region),
    enabled: !!region,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  });
};

export const useCountryByCode = (code: string) => {
  return useQuery({
    queryKey: ['country', code],
    queryFn: () => countryApi.getCountryByCode(code),
    enabled: !!code,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
  });
};
