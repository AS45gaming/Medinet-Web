import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';





export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  inStock: boolean;
  prescription?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface WatchlistItem extends Product {}

interface CartStore {
  items: CartItem[];
  watchlist: WatchlistItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  addToWatchlist: (product: Product) => void;
  removeFromWatchlist: (productId: number) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isInWatchlist: (productId: number) => boolean;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      watchlist: [],
      
      addToCart: (product, quantity = 1) => {
        console.log('Adding to cart:', product.name, 'qty:', quantity);
        const items = get().items;
        const existingItem = items.find(item => item.id === product.id);
        
        if (existingItem) {
          set({
            items: items.map(item =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          });
        } else {
          set({ items: [...items, { ...product, quantity }] });
        }
      },
      
      removeFromCart: (productId) => {
        console.log('Removing from cart:', productId);
        set({ items: get().items.filter(item => item.id !== productId) });
      },
      
      updateQuantity: (productId, quantity) => {
        console.log('Updating quantity:', productId, quantity);
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        
        set({
          items: get().items.map(item =>
            item.id === productId ? { ...item, quantity } : item
          )
        });
      },
      
      clearCart: () => {
        console.log('Clearing cart');
        set({ items: [] });
      },
      
      addToWatchlist: (product) => {
        console.log('Adding to watchlist:', product.name);
        const watchlist = get().watchlist;
        if (!watchlist.find(item => item.id === product.id)) {
          set({ watchlist: [...watchlist, product] });
        }
      },
      
      removeFromWatchlist: (productId) => {
        console.log('Removing from watchlist:', productId);
        set({ watchlist: get().watchlist.filter(item => item.id !== productId) });
      },
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
      
      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },
      
      isInWatchlist: (productId) => {
        return get().watchlist.some(item => item.id === productId);
      }
    }),
    {
      name: 'wellify-cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);


