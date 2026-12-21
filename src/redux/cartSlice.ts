import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getVariant, type PackId } from '../data/catalog';

export type CartItem = {
  key: string;
  variantId: PackId;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
};

const STORAGE_KEY = 'haus-of-sauce-cart';

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed.filter((item) => item.quantity > 0) : [];
  } catch {
    return [];
  }
}

function persist(items: CartItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

const initialState: CartState = {
  items: loadCart(),
  isOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (
      state,
      action: PayloadAction<{ variantId: PackId; quantity?: number }>,
    ) => {
      const quantity = action.payload.quantity ?? 1;
      const key = action.payload.variantId;
      const existing = state.items.find((item) => item.key === key);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ key, variantId: action.payload.variantId, quantity });
      }
      persist(state.items);
      state.isOpen = true;
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.key !== action.payload);
      persist(state.items);
    },
    setQuantity: (
      state,
      action: PayloadAction<{ key: string; quantity: number }>,
    ) => {
      const item = state.items.find((entry) => entry.key === action.payload.key);
      if (!item) return;
      item.quantity = Math.max(0, action.payload.quantity);
      state.items = state.items.filter((entry) => entry.quantity > 0);
      persist(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persist(state.items);
    },
    openCart: (state) => {
      state.isOpen = true;
    },
    closeCart: (state) => {
      state.isOpen = false;
    },
    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },
  },
});

export const {
  addItem,
  removeItem,
  setQuantity,
  clearCart,
  openCart,
  closeCart,
  toggleCart,
} = cartSlice.actions;

export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectCartOpen = (state: { cart: CartState }) => state.cart.isOpen;
export const selectCartCount = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartSubtotal = (state: { cart: CartState }) =>
  state.cart.items.reduce(
    (sum, item) => sum + getVariant(item.variantId).price * item.quantity,
    0,
  );

export default cartSlice.reducer;
