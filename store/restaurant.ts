import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RestaurantInfo {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  status: string;
  ownership: string;
  _count?: { orders: number; products: number; team: number };
}

interface RestaurantState {
  restaurantId: string | null;
  restaurants: RestaurantInfo[];
  setRestaurants: (restaurants: RestaurantInfo[]) => void;
  selectRestaurant: (id: string) => void;
}

export const useRestaurantStore = create<RestaurantState>()(
  persist(
    (set) => ({
      restaurantId: null,
      restaurants: [],
      setRestaurants: (restaurants) => set((state) => {
        const uniqueMap = new Map();
        for (const r of restaurants) {
          if (r && r.id && !uniqueMap.has(r.id)) {
            uniqueMap.set(r.id, r);
          }
        }
        const unique = Array.from(uniqueMap.values());
        const selected = state.restaurantId && unique.find(r => r.id === state.restaurantId)
          ? state.restaurantId
          : unique[0]?.id || null;
        return { restaurants: unique, restaurantId: selected };
      }),
      selectRestaurant: (id) => set({ restaurantId: id }),
    }),
    { name: 'chopchop-restaurant' }
  )
);
