import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  note?: string;
}

interface CartStore {
  items: CartItem[];
  restaurantSlug: string | null;
  restaurantName: string | null;
  tableNumber: number | null;
  setRestaurant: (slug: string, name: string) => void;
  setTableNumber: (num: number | null) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  updateNote: (id: string, note: string) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantSlug: null,
      restaurantName: null,
      tableNumber: null,
      setRestaurant: (slug, name) => set({ restaurantSlug: slug, restaurantName: name }),
      setTableNumber: (num) => set({ tableNumber: num }),
      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === item.id ? { ...i, qty: i.qty + 1 } : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, qty: 1 }] });
        }
      },
      removeItem: (id) => {
        const newItems = get().items.filter((i) => i.id !== id);
        if (newItems.length === 0) {
          set({ items: [], restaurantSlug: null, restaurantName: null });
        } else {
          set({ items: newItems });
        }
      },
      updateQty: (id, qty) => {
        if (qty <= 0) {
          get().removeItem(id);
        } else {
          set({
            items: get().items.map((i) => (i.id === id ? { ...i, qty } : i)),
          });
        }
      },
      updateNote: (id, note) => {
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, note } : i)),
        });
      },
      clearCart: () => set({ items: [], restaurantSlug: null, restaurantName: null, tableNumber: null }),
      total: () =>
        get().items.reduce((sum, item) => sum + item.price * item.qty, 0),
    }),
    { name: "chopchop-cart" }
  )
);
