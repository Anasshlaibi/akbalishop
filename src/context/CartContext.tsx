import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { useShop } from './ShopContext';
import { getInitialData } from '../seo/initialData';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOption?: string;
}

interface CartContextType {
  cart: CartItem[];
  wishlist: string[]; // Product IDs
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  totalItems: number;
  subtotal: number;
  freeShippingThreshold: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const readCart = (): CartItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem('akabli_cart') || '[]');
    return Array.isArray(parsed)
      ? parsed.filter(item => item && item.product && typeof item.product.id === 'string' && typeof item.product.price === 'number')
      : [];
  } catch {
    return [];
  }
};

const readWishlist = (): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem('akabli_wishlist') || '[]');
    return Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products } = useShop();

  const ready = useRef(!getInitialData());
  const [cart, setCart] = useState<CartItem[]>(() => (ready.current ? readCart() : []));
  const [wishlist, setWishlist] = useState<string[]>(() => (ready.current ? readWishlist() : []));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Synchronize cart item product details with live Supabase products state
  useEffect(() => {
    if (products && products.length > 0) {
      setCart(prevCart => {
        let hasChanges = false;
        const updated = prevCart
          .filter(item => item && item.product && item.product.id)
          .map(item => {
            const liveProd = products.find(p => p.id === item.product.id);
            if (liveProd && (liveProd.price !== item.product.price || liveProd.name !== item.product.name || liveProd.image !== item.product.image)) {
              hasChanges = true;
              return { ...item, product: liveProd };
            }
            return item;
          });
        return hasChanges ? updated : prevCart;
      });
    }
  }, [products]);

  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem('akabli_cart', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    if (!ready.current) return;
    try {
      localStorage.setItem('akabli_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  // Generated pages start without a cart: the visitor's own cart is added right after
  useEffect(() => {
    if (ready.current) return;
    ready.current = true;
    setCart(readCart());
    setWishlist(readWishlist());
  }, []);

  const addToCart = (product: Product, quantity = 1) => {
    if (!product || !product.id) return;
    const liveProduct = (products && products.find(p => p.id === product.id)) || product;
    if (!liveProduct.inStock) return;
    setCart(prev => {
      const validPrev = prev.filter(item => item && item.product && item.product.id);
      const existingIndex = validPrev.findIndex(item => item.product.id === liveProduct.id);
      if (existingIndex > -1) {
        const updated = [...validPrev];
        updated[existingIndex].quantity += quantity;
        updated[existingIndex].product = liveProduct;
        return updated;
      }
      return [...validPrev, { product: liveProduct, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item && item.product && item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => (item && item.product && item.product.id === productId) ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    if (!productId) return;
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => Boolean(productId && wishlist.includes(productId));

  const totalItems = cart.reduce((acc, item) => acc + (item && item.quantity ? item.quantity : 0), 0);
  const subtotal = cart.reduce((acc, item) => acc + (item && item.product && typeof item.product.price === 'number' ? item.product.price * (item.quantity || 1) : 0), 0);
  const freeShippingThreshold = 2000; // Free delivery in Morocco for orders > 2000 DH

  return (
    <CartContext.Provider value={{
      cart,
      wishlist,
      isCartOpen,
      setIsCartOpen,
      isWishlistOpen,
      setIsWishlistOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      totalItems,
      subtotal,
      freeShippingThreshold
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
