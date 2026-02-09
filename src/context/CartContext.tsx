import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { commerce, hasCommerceKey } from '../lib/commerce';
import type { CartItem, CartState, Money, Product } from '../lib/types';

const emptyMoney: Money = { raw: 0, formatted_with_symbol: '$0.00' };

const defaultCart: CartState = {
  id: undefined,
  items: [],
  subtotal: emptyMoney,
};

const STORAGE_KEY = 'jamalie-cart';

const formatMoney = (value: number): Money => ({
  raw: value,
  formatted_with_symbol: `$${value.toFixed(2)}`,
});

const calculateSubtotal = (items: CartItem[]): Money => {
  const total = items.reduce((sum, item) => sum + item.price.raw * item.quantity, 0);
  return formatMoney(total);
};

const loadLocalCart = (): CartState => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return defaultCart;
  try {
    const parsed = JSON.parse(stored) as CartState;
    return {
      id: parsed.id,
      items: parsed.items ?? [],
      subtotal: parsed.subtotal ?? calculateSubtotal(parsed.items ?? []),
    };
  } catch {
    return defaultCart;
  }
};

const saveLocalCart = (cart: CartState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
};

type CartContextValue = {
  cart: CartState;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartState>(defaultCart);

  useEffect(() => {
    if (!hasCommerceKey || !commerce) {
      setCart(loadLocalCart());
      return;
    }

    commerce.cart
      .retrieve()
      .then((commerceCart) => {
        const items = (commerceCart.line_items || []).map((item) => ({
          id: item.id,
          name: item.name,
          price: {
            raw: item.price.raw,
            formatted_with_symbol: item.price.formatted_with_symbol,
          },
          image: item.image,
          quantity: item.quantity,
        }));

        setCart({
          id: commerceCart.id,
          items,
          subtotal: {
            raw: commerceCart.subtotal.raw,
            formatted_with_symbol: commerceCart.subtotal.formatted_with_symbol,
          },
        });
      })
      .catch(() => {
        setCart(loadLocalCart());
      });
  }, []);

  useEffect(() => {
    if (!hasCommerceKey) {
      saveLocalCart(cart);
    }
  }, [cart]);

  const addToCart = async (product: Product, quantity = 1) => {
    if (hasCommerceKey && commerce) {
      const response = await commerce.cart.add(product.id, quantity);
      const items = response.cart.line_items.map((item) => ({
        id: item.id,
        name: item.name,
        price: {
          raw: item.price.raw,
          formatted_with_symbol: item.price.formatted_with_symbol,
        },
        image: item.image,
        quantity: item.quantity,
      }));

      setCart({
        id: response.cart.id,
        items,
        subtotal: {
          raw: response.cart.subtotal.raw,
          formatted_with_symbol: response.cart.subtotal.formatted_with_symbol,
        },
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.items.find((item) => item.id === product.id);
      const items = existing
        ? prev.items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [
            ...prev.items,
            {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              quantity,
            },
          ];

      return {
        id: prev.id,
        items,
        subtotal: calculateSubtotal(items),
      };
    });
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (hasCommerceKey && commerce) {
      const response = await commerce.cart.update(id, { quantity });
      const items = response.cart.line_items.map((item) => ({
        id: item.id,
        name: item.name,
        price: {
          raw: item.price.raw,
          formatted_with_symbol: item.price.formatted_with_symbol,
        },
        image: item.image,
        quantity: item.quantity,
      }));

      setCart({
        id: response.cart.id,
        items,
        subtotal: {
          raw: response.cart.subtotal.raw,
          formatted_with_symbol: response.cart.subtotal.formatted_with_symbol,
        },
      });
      return;
    }

    setCart((prev) => {
      const items = prev.items
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(quantity, 1) } : item,
        )
        .filter((item) => item.quantity > 0);
      return {
        id: prev.id,
        items,
        subtotal: calculateSubtotal(items),
      };
    });
  };

  const removeItem = async (id: string) => {
    if (hasCommerceKey && commerce) {
      const response = await commerce.cart.remove(id);
      const items = response.cart.line_items.map((item) => ({
        id: item.id,
        name: item.name,
        price: {
          raw: item.price.raw,
          formatted_with_symbol: item.price.formatted_with_symbol,
        },
        image: item.image,
        quantity: item.quantity,
      }));

      setCart({
        id: response.cart.id,
        items,
        subtotal: {
          raw: response.cart.subtotal.raw,
          formatted_with_symbol: response.cart.subtotal.formatted_with_symbol,
        },
      });
      return;
    }

    setCart((prev) => {
      const items = prev.items.filter((item) => item.id !== id);
      return {
        id: prev.id,
        items,
        subtotal: calculateSubtotal(items),
      };
    });
  };

  const clearCart = async () => {
    if (hasCommerceKey && commerce) {
      const response = await commerce.cart.empty();
      setCart({
        id: response.cart.id,
        items: [],
        subtotal: {
          raw: response.cart.subtotal.raw,
          formatted_with_symbol: response.cart.subtotal.formatted_with_symbol,
        },
      });
      return;
    }

    setCart(defaultCart);
  };

  const value = useMemo(
    () => ({ cart, addToCart, updateQuantity, removeItem, clearCart }),
    [cart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
