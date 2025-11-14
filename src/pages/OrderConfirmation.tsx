import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ordersAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Truck, Mail, Home, ShoppingBag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

type OrderItem = {
  id: string;
  product: {
    id: string;
    name: string;
    price: number;
    discountedPrice?: number;
    thumbnail: string;
  };
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  orderNumber: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  shippingAddress: {
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: 'stripe' | 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber?: string;
  trackingUrl?: string;
};

const OrderConfirmation = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isPrinting, setIsPrinting] = useState(false);

  // Fetch order details
  const { data: order, isLoading, isError } = useQuery<Order>({
    queryKey: ['order', id],
    queryFn: () => ordersAPI.getOrder(id!).then(res => res.data),
    enabled: !!id,
  });

  // Handle print
  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 200);
  };

  // Redirect if no order ID
  useEffect(() => {
    if (!id) {
      navigate('/orders');
    }
  }, [id, navigate]);

  if (isLoading) {
    return <OrderConfirmationSkeleton />;
  }

  if (isError || !order) {
    return (
      <div className="container mx-auto py-12 text-center">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-flex items-center">
          <span>Unable to load order details. Please try again later.</span>
        </div>
        <div className="mt-6">
          <Button onClick={() => navigate('/orders')}>View All Orders</Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className={`bg-gray-50 py-12 ${isPrinting ? 'px-0' : 'px-4'}`}>
      <div className={`container mx-auto ${!isPrinting && 'max-w-4xl'}`}>
        <div className={`bg-white rounded-lg shadow-sm ${!isPrinting && 'p-6 md:p-8'}`}>
          {/* Print Header */}
          {isPrinting && (
            <div className="print-only mb-8 border-b pb-4">
              <h1 className="text-2xl font-bold text-center">Order Confirmation</h1>
              <p className="text-center text-gray-600">Order #{order.orderNumber}</p>
              <p className="text-center text-sm text-gray-500">
                {formatDate(order.createdAt)}
              </p>
            </div>
          )}

          {/* Success Message */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Thank you for your order!
            </h1>
            <p className="text-gray-600 mb-4">
              Your order has been placed and is being processed. We'll send you a confirmation email with your order details.
            </p>
            <p className="text-sm text-gray-500">
              Order #{order.orderNumber} • Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          {/* Order Status */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold">Order Status</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                order.status === 'delivered' 
                  ? 'bg-green-100 text-green-800' 
                  : order.status === 'cancelled'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            
            <div className="relative pt-6">
              <div className="absolute top-0 left-4 h-full w-0.5 bg-gray-200">
                <div 
                  className={`absolute top-0 left-0 w-full h-full bg-primary transition-all duration-500`}
                  style={{
                    height: order.status === 'pending' 
                      ? '25%' 
                      : order.status === 'processing' 
                      ? '50%' 
                      : order.status === 'shipped'
                      ? '75%'
                      : '100%',
                  }}
                />
              </div>
              
              {[
                { status: 'pending', label: 'Order Placed', icon: <Clock className="w-5 h-5" /> },
                { status: 'processing', label: 'Processing', icon: <ShoppingBag className="w-5 h-5" /> },
                { status: 'shipped', label: 'Shipped', icon: <Truck className="w-5 h-5" /> },
                { status: 'delivered', label: 'Delivered', icon: <CheckCircle className="w-5 h-5" /> },
              ].map((step, index) => (
                <div key={step.status} className="relative pl-10 pb-8">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    (order.status === 'delivered' || 
                     (order.status === 'shipped' && index <= 2) ||
                     (order.status === 'processing' && index <= 1) ||
                     (order.status === 'pending' && index === 0))
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step.icon}
                  </div>
                  <div className="mt-1">
                    <h3 className="font-medium text-gray-900">{step.label}</h3>
                    {step.status === 'shipped' && order.trackingNumber && (
                      <p className="text-sm text-gray-600">
                        Tracking: {order.trackingNumber}
                        {order.trackingUrl && (
                          <a 
                            href={order.trackingUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="ml-2 text-primary hover:underline"
                          >
                            Track Order
                          </a>
                        )}
                      </p>
                    )}
                    {step.status === 'delivered' && order.estimatedDelivery && (
                      <p className="text-sm text-gray-600">
                        Delivered on {formatDate(order.estimatedDelivery)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                          <img 
                            src={item.product.thumbnail} 
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-medium">{item.product.name}</h4>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          {item.product.discountedPrice && (
                            <p className="text-sm text-gray-600">
                              ₹{item.product.discountedPrice.toLocaleString()} each
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>₹{order.subtotal.toLocaleString()}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span>-₹{order.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>Free</span>
                    </div>
                    <div className="flex justify-between font-bold pt-2 border-t">
                      <span>Total</span>
                      <span>₹{order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping & Payment */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Shipping Address</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <p className="font-medium">{order.shippingAddress.name}</p>
                    <p className="text-gray-700">
                      {order.shippingAddress.addressLine1}
                      {order.shippingAddress.addressLine2 && (
                        <>, {order.shippingAddress.addressLine2}</>
                      )}
                    </p>
                    <p className="text-gray-700">
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                    </p>
                    <p className="text-gray-700">{order.shippingAddress.country}</p>
                    <p className="text-gray-700">Phone: {order.shippingAddress.phone}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center">
                    <div className="p-2 bg-gray-100 rounded-md mr-3">
                      {order.paymentMethod === 'cod' ? (
                        <Truck className="w-5 h-5 text-gray-600" />
                      ) : order.paymentMethod === 'stripe' ? (
                        <CreditCard className="w-5 h-5 text-gray-600" />
                      ) : (
                        <Wallet className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium capitalize">
                        {order.paymentMethod === 'cod' 
                          ? 'Cash on Delivery' 
                          : order.paymentMethod === 'stripe' 
                          ? 'Credit/Debit Card' 
                          : 'Razorpay'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.paymentStatus === 'paid' 
                          ? 'Paid on ' + formatDate(order.createdAt)
                          : 'Payment pending'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Support Info */}
          <div className="bg-blue-50 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <Mail className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium">Need help with your order?</h3>
                <p className="text-sm text-gray-600">
                  Contact our customer support at{' '}
                  <a href="mailto:support@vastraverse.com" className="text-primary hover:underline">
                    support@vastraverse.com
                  </a>
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" onClick={handlePrint} className="print-hidden">
                Print Receipt
              </Button>
              <Button asChild>
                <Link to="/orders" className="print-hidden">
                  View All Orders
                </Link>
              </Button>
            </div>
          </div>

          {!isPrinting && (
            <div className="mt-8 text-center">
              <Button variant="outline" asChild>
                <Link to="/" className="inline-flex items-center">
                  <Home className="w-4 h-4 mr-2" />
                  Continue Shopping
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Skeleton loader for the order confirmation page
const OrderConfirmationSkeleton = () => {
  return (
    <div className="container mx-auto py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <Skeleton className="w-16 h-16 rounded-full mx-auto mb-4" />
          <Skeleton className="h-8 w-64 mx-auto mb-2" />
          <Skeleton className="h-5 w-80 mx-auto mb-4" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              {[1, 2].map((i) => (
                <div key={i} className="flex justify-between items-start mb-6">
                  <div className="flex items-start space-x-3">
                    <Skeleton className="w-16 h-16 rounded-md" />
                    <div>
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              ))}
              <div className="space-y-2 pt-4 border-t">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center">
                  <Skeleton className="w-10 h-10 rounded-full mr-3" />
                  <div>
                    <Skeleton className="h-5 w-32 mb-1" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper component for the separator
const Separator = () => <div className="border-t border-gray-200 my-4" />;

export default OrderConfirmation;
