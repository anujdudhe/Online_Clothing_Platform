import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "react-hot-toast";

interface ProductCardProps {
  id?: string | number;
  image: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
}

const ProductCard = ({ id, image, name, category, price, originalPrice }: ProductCardProps) => {
  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const { isAuthenticated } = useAuth();
  const { addToCart, isLoading: cartLoading } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist, items: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  
  const productId = id?.toString() || '';
  const inWishlist = productId ? isInWishlist(productId) : false;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!productId) {
      toast.error("Product ID is missing");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      await addToCart(productId, 1);
    } catch (error) {
      // Error is already handled in the context
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!productId) {
      toast.error("Product ID is missing");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Please login to add items to wishlist");
      navigate("/login");
      return;
    }

    try {
      if (inWishlist) {
        // Find the wishlist item ID
        const wishlistItem = wishlistItems.find(item => item.product.id === productId);
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id);
        }
      } else {
        await addToWishlist(productId);
      }
    } catch (error) {
      // Error is already handled in the context
    }
  };
  
  return (
    <Link to={productId ? `/product/${productId}` : "#"}>
      <Card className="group overflow-hidden border-border hover:shadow-[0_8px_30px_-4px_hsl(var(--primary)/0.15)] transition-all duration-300 cursor-pointer">
      <div className="relative overflow-hidden aspect-square bg-muted">
        <img 
          src={image} 
          alt={name}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
        />
        
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
            {discount}% OFF
          </div>
        )}
        
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button 
              size="icon" 
              variant="secondary" 
              className={`rounded-full h-9 w-9 ${inWishlist ? 'bg-primary text-primary-foreground' : ''}`}
              onClick={handleWishlistToggle}
            >
              <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
          </Button>
        </div>
        
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
            <Button 
              className="w-full bg-background/95 text-foreground hover:bg-background backdrop-blur-sm"
              onClick={handleAddToCart}
              disabled={cartLoading || !productId}
            >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>
      
      <div className="p-4 space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">{category}</p>
        <h3 className="font-semibold text-foreground line-clamp-2">{name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">₹{price.toLocaleString()}</span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">₹{originalPrice.toLocaleString()}</span>
          )}
        </div>
      </div>
    </Card>
    </Link>
  );
};

export default ProductCard;
