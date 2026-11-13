'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItem } from '@/lib/api';

export interface CartItem {
  dish: MenuItem;
  qty: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (dish: MenuItem, qty?: number) => void;
  removeFromCart: (dishId: number) => void;
  updateQty: (dishId: number, qty: number) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  clearCart: () => {},
  subtotal: 0,
  itemCount: 0,
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('rms_cart');
    if (saved) {
      try {
        setCart(JSON.parse(saved));
      } catch {
        localStorage.removeItem('rms_cart');
      }
    }
  }, []);

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('rms_cart', JSON.stringify(newCart));
  };

  const addToCart = (dish: MenuItem, qty: number = 1) => {
    const existingIndex = cart.findIndex((item) => item.dish.id === dish.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].qty += qty;
      saveCart(updated);
    } else {
      saveCart([...cart, { dish, qty }]);
    }
  };

  const updateQty = (dishId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(dishId);
      return;
    }
    const updated = cart.map((item) =>
      item.dish.id === dishId ? { ...item, qty } : item
    );
    saveCart(updated);
  };

  const removeFromCart = (dishId: number) => {
    const updated = cart.filter((item) => item.dish.id !== dishId);
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  const subtotal = cart.reduce((acc, item) => acc + item.dish.price * item.qty, 0);
  const itemCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        subtotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

