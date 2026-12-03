import { createContext, useContext, useState, useEffect, useCallback } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("electro_cart");
      if (!saved) return [];

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error("Stored cart must be an array.");
      return parsed.filter(item =>
        item &&
        Number.isInteger(Number(item.id)) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0 &&
        Number(item.availableQuantity ?? Number.MAX_SAFE_INTEGER) >= item.quantity
      );
    } catch (error) {
      console.error("Stored cart is invalid", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("electro_cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Could not persist cart", error);
    }
  }, [cart]);

  const addToCart = useCallback((product, quantity = 1) => {
    const requestedQuantity = Math.floor(Number(quantity));
    const price = Number(product?.price);
    if (!product || !Number.isInteger(Number(product.id)) ||
        !Number.isFinite(price) || price < 0 ||
        !Number.isFinite(requestedQuantity) || requestedQuantity < 1) return;

    const stock = Number(product.quantity);
    const maxQuantity = Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : Number.MAX_SAFE_INTEGER;
    if (maxQuantity < 1) return;

    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id
          ? {
              ...i,
              ...product,
              availableQuantity: maxQuantity,
              quantity: Math.min(i.quantity + requestedQuantity, maxQuantity)
            }
          : i
        );
      }
      return [...prev, {
        ...product,
        availableQuantity: maxQuantity,
        quantity: Math.min(requestedQuantity, maxQuantity)
      }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart(prev => prev.filter(i => i.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const nextQuantity = Math.floor(Number(quantity));
    if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
      setCart(prev => prev.filter(i => i.id !== productId));
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.id !== productId) return item;
      const availableQuantity = Number(item.availableQuantity);
      const maxQuantity = Number.isFinite(availableQuantity) && availableQuantity > 0
        ? Math.floor(availableQuantity)
        : Number.MAX_SAFE_INTEGER;
      return { ...item, quantity: Math.min(nextQuantity, maxQuantity) };
    }));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
