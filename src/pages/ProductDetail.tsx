import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { productsAPI } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Star, Heart, Share2, ChevronLeft, ChevronRight, ShoppingCart, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type ProductVariant = {
  id: string;
  name: string;
  price: number;
  discountedPrice?: number;
  stock: number;
  color: string;
  size: string;
};

type ProductImage = {
  id: string;
  url: string;
  alt: string;
};

type ProductReview = {
  id: string;
  user: {
    name: string;
    avatar: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
};

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stock: number;
  sku: string;
  category: string;
  tags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  specifications: Record<string, string>;
  reviews: ProductReview[];
  relatedProducts: Array<{
    id: string;
    name: string;
    price: number;
    discountedPrice?: number;
    thumbnail: string;
    rating: number;
  }>;
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, isLoading: isCartLoading } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  // Fetch product details
  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () => productsAPI.getProduct(id!).then(res => res.data),
    enabled: !!id,
  });

  // Set default variant when product loads
  useEffect(() => {
    if (product?.variants?.length) {
      setSelectedVariant(product.variants[0].id);
    }
  }, [product]);

  const selectedVariantData = product?.variants.find(v => v.id === selectedVariant);
  const displayPrice = selectedVariantData?.discountedPrice || selectedVariantData?.price || product?.price || 0;
  const originalPrice = selectedVariantData?.price || product?.price || 0;
  const hasDiscount = !!selectedVariantData?.discountedPrice || (product?.discountedPrice && product.discountedPrice < originalPrice);

  const handleAddToCart = async () => {
    if (!product) return;
    
    try {
      await addToCart(selectedVariant || product.id, quantity);
      toast.success('Added to cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  const toggleWishlist = async () => {
    if (!product) return;
    
    try {
      setIsWishlistLoading(true);
      const productId = selectedVariant || product.id;
      
      if (isInWishlist(productId)) {
        await removeFromWishlist(productId);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(productId);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      console.error('Wishlist operation failed:', error);
    } finally {
      setIsWishlistLoading(false);
    }
  };

  const nextImage = () => {
    if (!product?.images?.length) return;
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    if (!product?.images?.length) return;
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Button onClick={() => navigate('/')}>Back to Home</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Breadcrumb */}
      <nav className="flex mb-6" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li>
            <a href="/" className="text-gray-700 hover:text-primary">
              Home
            </a>
          </li>
          <li>
            <span className="mx-2 text-gray-400">/</span>
          </li>
          <li>
            <a href={`/category/${product.category.toLowerCase()}`} className="text-gray-700 hover:text-primary">
              {product.category}
            </a>
          </li>
          <li>
            <span className="mx-2 text-gray-400">/</span>
          </li>
          <li className="text-gray-900">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
            {product.images?.length > 0 && (
              <>
                <img
                  src={product.images[currentImageIndex]?.url}
                  alt={product.images[currentImageIndex]?.alt || product.name}
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-md"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-md"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {product.images?.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setCurrentImageIndex(index)}
                className={`aspect-square rounded-md overflow-hidden border-2 ${currentImageIndex === index ? 'border-primary' : 'border-transparent'}`}
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <div className="flex items-center mt-2 space-x-2">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${star <= Math.round(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
              <span className="text-sm text-green-600 font-medium">
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-4">
              <span className={`text-3xl font-bold ${hasDiscount ? 'text-red-600' : 'text-gray-900'}`}>
                ₹{displayPrice.toLocaleString()}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-500 line-through">
                    ₹{originalPrice.toLocaleString()}
                  </span>
                  <Badge variant="destructive" className="text-sm">
                    {Math.round(((originalPrice - displayPrice) / originalPrice) * 100)}% OFF
                  </Badge>
                </>
              )}
            </div>
            <p className="text-sm text-gray-600">
              {selectedVariantData?.stock || product.stock} units available
            </p>
          </div>

          {product.variants?.length > 0 && (
            <div>
              <h3 className="font-medium mb-2">Variants</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <Button
                    key={variant.id}
                    variant={selectedVariant === variant.id ? 'default' : 'outline'}
                    onClick={() => setSelectedVariant(variant.id)}
                    className="min-w-[80px]"
                  >
                    {variant.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center border rounded-md">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="h-10 w-10 text-xl"
                >
                  -
                </Button>
                <span className="w-12 text-center">{quantity}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="h-10 w-10 text-xl"
                >
                  +
                </Button>
              </div>
              
              <Button 
                onClick={handleAddToCart}
                disabled={isCartLoading || !product.inStock}
                className="flex-1"
              >
                {isCartLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingCart className="mr-2 h-4 w-4" />
                )}
                Add to Cart
              </Button>
              
              <Button 
                variant="outline" 
                size="icon"
                onClick={toggleWishlist}
                disabled={isWishlistLoading}
              >
                {isWishlistLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Heart 
                    className={`h-5 w-5 ${isInWishlist(selectedVariant || product.id) ? 'fill-current text-red-500' : ''}`} 
                  />
                )}
              </Button>
              
              <Button variant="outline" size="icon">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
            
            <Button 
              onClick={handleBuyNow}
              disabled={isCartLoading || !product.inStock}
              className="w-full"
              size="lg"
            >
              Buy Now
            </Button>
          </div>

          <div className="pt-4 border-t">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">SKU:</span> {product.sku}
              </div>
              <div>
                <span className="text-gray-500">Category:</span> {product.category}
              </div>
              <div>
                <span className="text-gray-500">Tags:</span> {product.tags?.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="description" className="py-6">
            <div className="prose max-w-none">
              {product.description.split('\n').map((paragraph, i) => (
                <p key={i} className="mb-4">{paragraph}</p>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="specifications" className="py-6">
            <div className="space-y-4">
              {Object.entries(product.specifications || {}).map(([key, value]) => (
                <div key={key} className="flex">
                  <span className="w-1/3 font-medium text-gray-600">{key}</span>
                  <span className="flex-1">{value}</span>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="reviews" className="py-6">
            {product.reviews?.length > 0 ? (
              <div className="space-y-6">
                {product.reviews.map((review) => (
                  <div key={review.id} className="border-b pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          {review.user.avatar ? (
                            <img 
                              src={review.user.avatar} 
                              alt={review.user.name} 
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-gray-600 font-medium">
                              {review.user.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium">{review.user.name}</h4>
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No reviews yet. Be the first to review!</p>
            )}
            
            <Button variant="outline" className="mt-6">
              Write a Review
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related Products */}
      {product.relatedProducts?.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {product.relatedProducts.map((relatedProduct) => (
              <div key={relatedProduct.id} className="group">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2">
                  <img
                    src={relatedProduct.thumbnail}
                    alt={relatedProduct.name}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                </div>
                <h3 className="font-medium">{relatedProduct.name}</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold">₹{relatedProduct.discountedPrice?.toLocaleString() || relatedProduct.price.toLocaleString()}</span>
                    {relatedProduct.discountedPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">
                        ₹{relatedProduct.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm ml-1">{relatedProduct.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
