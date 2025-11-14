import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  inStock: boolean;
};

export default function Wishlist() {
  // Mock data - in a real app, this would come from an API
  const wishlistItems: Product[] = [
    {
      id: '1',
      name: 'Royal Silk Saree with Gold Zari Work',
      price: 12499,
      originalPrice: 14999,
      image: '/placeholder-saree.jpg',
      inStock: true,
    },
    {
      id: '2',
      name: 'Emerald Green Embroidered Kurta Set',
      price: 4999,
      originalPrice: 6999,
      image: '/placeholder-kurta.jpg',
      inStock: true,
    },
  ];

  const handleRemoveFromWishlist = (productId: string) => {
    // TODO: Implement remove from wishlist
    console.log('Remove from wishlist:', productId);
  };

  const handleMoveToCart = (productId: string) => {
    // TODO: Implement move to cart
    console.log('Move to cart:', productId);
  };

  if (wishlistItems.length === 0) {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Heart className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4">Your wishlist is empty</CardTitle>
          <CardDescription>
            Save items you love by clicking the heart icon while shopping.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Button>Continue Shopping</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Wishlist</h1>
        <p className="text-muted-foreground">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in wishlist
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {wishlistItems.map((item) => (
          <Card key={item.id} className="group relative overflow-hidden">
            <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover object-center transition-transform group-hover:scale-105"
              />
              <div className="absolute right-2 top-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm hover:bg-destructive/90 hover:text-destructive-foreground"
                  onClick={() => handleRemoveFromWishlist(item.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Remove from wishlist</span>
                </Button>
              </div>
            </div>
            <CardContent className="p-4">
              <h3 className="font-medium text-sm line-clamp-2 mb-1">{item.name}</h3>
              <div className="flex items-center justify-between">
                <div className="space-x-2">
                  <span className="font-semibold">₹{item.price.toLocaleString('en-IN')}</span>
                  {item.originalPrice > item.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      ₹{item.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant={item.inStock ? 'default' : 'outline'}
                size="sm"
                className="mt-3 w-full"
                disabled={!item.inStock}
                onClick={() => handleMoveToCart(item.id)}
              >
                {item.inStock ? (
                  <>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Cart
                  </>
                ) : (
                  'Out of Stock'
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
