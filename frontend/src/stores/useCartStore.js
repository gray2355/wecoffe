import { create } from 'zustand';
import { useAuthStore } from './useAuthStore';
import { calculateCartTotals, isSameProductVariant } from '../utils/cartHelpers';

function getCartKey(user) {
  return user?.id ? `sipgo_cart_${user.id}` : 'sipgo_cart_guest';
}

function readCart(key) {
  try {
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function cartSnapshot(items) {
  return { items, cartItems: items, ...calculateCartTotals(items) };
}

function matchesItem(item, productId, variant) {
  return (
    String(item.id ?? item.product_id) === String(productId) &&
    (!variant || isSameProductVariant(item, { ...variant, id: productId }))
  );
}

const initialKey = getCartKey(useAuthStore.getState().user);

export const useCartStore = create((set, get) => {
  function updateCart(updater) {
    const key = getCartKey(useAuthStore.getState().user);
    const state = get();
    const items = updater(state.cartKey === key ? state.items : readCart(key));
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
      console.error('Gagal menyimpan keranjang:', error);
    }
    set({ cartKey: key, ...cartSnapshot(items) });
  }

  return {
    cartKey: initialKey,
    ...cartSnapshot(readCart(initialKey)),

    addToCart: (product) => {
      const id = product?.id ?? product?.product_id;
      if (!id) return;
      const newItem = {
        ...product,
        id,
        product_id: id,
        quantity: Math.max(1, Number(product.quantity) || 1),
      };
      updateCart((items) =>
        items.some((item) => isSameProductVariant(item, newItem))
          ? items.map((item) =>
              isSameProductVariant(item, newItem)
                ? { ...item, quantity: (Number(item.quantity) || 0) + newItem.quantity }
                : item,
            )
          : [...items, newItem],
      );
    },

    updateQuantity: (id, quantity, variant = null) => {
      const value = Number(quantity);
      if (!Number.isFinite(value) || value < 1) return;
      updateCart((items) =>
        items.map((item) =>
          matchesItem(item, id, variant) ? { ...item, quantity: value } : item,
        ),
      );
    },

    removeFromCart: (id, variant = null) => {
      updateCart((items) => items.filter((item) => !matchesItem(item, id, variant)));
    },

    clearCart: () => updateCart(() => []),
  };
});

// Switch carts synchronously when the authenticated account changes.
useAuthStore.subscribe((state) => {
  const key = getCartKey(state.user);
  if (key !== useCartStore.getState().cartKey) {
    useCartStore.setState({ cartKey: key, ...cartSnapshot(readCart(key)) });
  }
});

export default useCartStore;
