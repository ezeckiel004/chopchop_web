import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RestaurantInfo {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  status: string;
  ownership: string;
  settings?: {
    themeColor?: string;
    fontFamily?: string;
    template?: string;
    language?: string;
    [key: string]: any;
  } | null;
  _count?: { orders: number; products: number; team: number };
}

interface RestaurantState {
  restaurantId: string | null;
  restaurants: RestaurantInfo[];
  themeColor: string;
  setRestaurants: (restaurants: RestaurantInfo[]) => void;
  selectRestaurant: (id: string) => void;
  setThemeColor: (color: string) => void;
  updateCurrentRestaurantSettings: (newSettings: Record<string, any>) => void;
}

export const useRestaurantStore = create<RestaurantState>()(
  persist(
    (set) => ({
      restaurantId: null,
      restaurants: [],
      themeColor: '#E8181B',
      setRestaurants: (restaurants) => set((state) => {
        const uniqueMap = new Map();
        for (const r of restaurants) {
          if (r && r.id && !uniqueMap.has(r.id)) {
            uniqueMap.set(r.id, r);
          }
        }
        const unique = Array.from(uniqueMap.values()) as RestaurantInfo[];
        const selected = state.restaurantId && unique.find(r => r.id === state.restaurantId)
          ? state.restaurantId
          : unique[0]?.id || null;
        const current = unique.find(r => r.id === selected);
        const resolvedTheme = current?.settings?.themeColor || state.themeColor || '#E8181B';
        return { restaurants: unique, restaurantId: selected, themeColor: resolvedTheme };
      }),
      selectRestaurant: (id) => set((state) => {
        const current = state.restaurants.find(r => r.id === id);
        return {
          restaurantId: id,
          themeColor: current?.settings?.themeColor || state.themeColor || '#E8181B',
        };
      }),
      setThemeColor: (color) => set((state) => {
        const updatedRestaurants = state.restaurants.map(r => 
          r.id === state.restaurantId 
            ? { ...r, settings: { ...r.settings, themeColor: color } }
            : r
        );
        return { themeColor: color, restaurants: updatedRestaurants };
      }),
      updateCurrentRestaurantSettings: (newSettings) => set((state) => {
        const updatedRestaurants = state.restaurants.map(r => 
          r.id === state.restaurantId 
            ? { ...r, settings: { ...r.settings, ...newSettings } }
            : r
        );
        return {
          restaurants: updatedRestaurants,
          themeColor: newSettings.themeColor || state.themeColor || '#E8181B',
        };
      }),
    }),
    { name: 'chopchop-restaurant' }
  )
);
