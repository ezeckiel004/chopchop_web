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
        const selected = state.restaurantId && restaurants.find(r => r.id === state.restaurantId)
          ? state.restaurantId
          : restaurants[0]?.id || null;
        return { restaurants, restaurantId: selected };
      }),
      selectRestaurant: (id) => set({ restaurantId: id }),
    }),
    { name: 'chopchop-restaurant' }
  )
);
