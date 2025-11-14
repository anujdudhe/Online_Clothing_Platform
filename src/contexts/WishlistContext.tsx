import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { wishlistAPI } from '@/lib/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

export interface WishlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    discountedPrice?: number;
    thumbnail: string;
    inStock: boolean;
  };
  addedAt: string;
}

export interface WishlistContextType {
  items: WishlistItem[];
  isLoading: boolean;
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (itemId: string) => Promise<void>;
  moveToCart: (itemId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  // Fetch wishlist on initial load and when auth state changes
  useEffect(() => {
    if (isAuthenticated) {
      refreshWishlist();
    } else {
      setItems([]);
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const refreshWishlist = async () => {
    if (!isAuthenticated) return;
    
    try {
      setIsLoading(true);
      const { data } = await wishlistAPI.getWishlist();
      setItems(data.items || []);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
      toast.error('Failed to load wishlist');
    } finally {
      setIsLoading(false);
    }
  };

  const isInWishlist = (productId: string) => {
    return items.some(item => item.product.id === productId);
  };

  const addToWishlist = async (productId: string) => {
    try {
      setIsLoading(true);
      await wishlistAPI.addToWishlist(productId);
      await refreshWishlist();
      toast.success('Added to wishlist');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add to wishlist');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromWishlist = async (itemId: string) => {
    try {
      setIsLoading(true);
      await wishlistAPI.removeFromWishlist(itemId);
      await refreshWishlist();
      toast.success('Removed from wishlist');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove from wishlist');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const moveToCart = async (itemId: string) => {
    try {
      setIsLoading(true);
      await wishlistAPI.moveToCart(itemId);
      await refreshWishlist();
      toast.success('Moved to cart');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to move to cart');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        isLoading,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        moveToCart,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
