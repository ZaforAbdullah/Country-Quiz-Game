import axios from 'axios';
import type { Country } from '../types';

const BASE_URL = 'https://restcountries.com/v3.1';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export const countryApi = {
  // Fetch all independent countries
  getAllCountries: async (): Promise<Country[]> => {
    try {
      const response = await api.get<Country[]>(
        '/independent?status=true&fields=name,flags,capital,region,subregion,population,cca3,cca2'
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw new Error('Failed to fetch countries data');
    }
  },

  // Fetch countries by region
  getCountriesByRegion: async (region: string): Promise<Country[]> => {
    try {
      const response = await api.get<Country[]>(
        `/region/${region}?fields=name,flags,capital,region,subregion,population,cca3,cca2`
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching countries for region ${region}:`, error);
      throw new Error(`Failed to fetch countries for region: ${region}`);
    }
  },

  // Fetch country by code
  getCountryByCode: async (code: string): Promise<Country> => {
    try {
      const response = await api.get<Country[]>(
        `/alpha/${code}?fields=name,flags,capital,region,subregion,population,cca3,cca2`
      );
      const country = response.data[0];
      if (!country) {
        throw new Error(`Country with code ${code} not found`);
      }
      return country;
    } catch (error) {
      console.error(`Error fetching country with code ${code}:`, error);
      throw new Error(`Failed to fetch country with code: ${code}`);
    }
  },
};
