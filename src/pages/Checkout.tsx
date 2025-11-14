import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { checkoutSchema, CheckoutFormData } from '@/lib/validations';
import { toast } from 'react-hot-toast';
import { ordersAPI } from '@/lib/api';
import { processStripePayment, processRazorpayPayment } from '@/lib/payment';
import { Button } from '@/components/ui/button';
import { Input as FormInput } from '@/components/ui/FormInput';
import { Select as FormSelect } from '@/components/ui/FormSelect';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, MapPin, CreditCard, Wallet, Truck } from 'lucide-react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from '@/components/checkout/CheckoutForm';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

type Address = {
  id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, discount, total, clearCart, isLoading: isCartLoading } = useCart();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'razorpay' | 'cod'>('stripe');
  const [clientSecret, setClientSecret] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      saveAddress: true,
      paymentMethod: 'stripe',
    },
  });

  // Fetch saved addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        // This would be an API call to get user's saved addresses
        // const { data } = await userAPI.getAddresses();
        // setSavedAddresses(data.addresses);
        // const defaultAddress = data.addresses.find((a: Address) => a.isDefault);
        // if (defaultAddress) setSelectedAddressId(defaultAddress.id);
      } catch (error) {
        console.error('Failed to fetch addresses:', error);
      }
    };

    if (user) {
      fetchAddresses();
    }
  }, [user]);

  // Create payment intent when step changes to payment
  useEffect(() => {
    if (step === 3 && paymentMethod === 'stripe' && total > 0) {
      const createPaymentIntent = async () => {
        try {
          setIsProcessing(true);
          const { data } = await ordersAPI.createPaymentIntent(total * 100); // Convert to cents
          setClientSecret(data.clientSecret);
        } catch (error) {
          console.error('Failed to create payment intent:', error);
          toast.error('Failed to initialize payment');
        } finally {
          setIsProcessing(false);
        }
      };

      createPaymentIntent();
    }
  }, [step, paymentMethod, total]);

  const selectedAddress = savedAddresses.find(addr => addr.id === selectedAddressId);
  const isNewAddress = !selectedAddressId;

  const handleAddressSubmit = (data: CheckoutFormData) => {
    // In a real app, you would save the address to the user's account
    // and then proceed to the next step
    setStep(2);
  };

  const handleDeliverySubmit = (data: any) => {
    setStep(3);
  };

  const handlePaymentSubmit = async (data: any) => {
    if (!user) {
      toast.error('Please log in to continue');
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      navigate('/cart');
      return;
    }

    try {
      setIsProcessing(true);

      // Create order data
      const orderData = {
        items: items.map(item => ({
          productId: item.product.id,
          variantId: item.id,
          quantity: item.quantity,
          price: item.product.discountedPrice || item.product.price,
        })),
        shippingAddress: selectedAddress || {
          name: `${data.firstName} ${data.lastName}`,
          phone: data.phone,
          addressLine1: data.address,
          city: data.city,
          state: data.state,
          postalCode: data.postalCode,
          country: data.country,
          isDefault: data.saveAddress,
        },
        paymentMethod,
        subtotal,
        discount,
        total,
        notes: data.notes || '',
      };

      // Create order on the server
      const { data: order } = await ordersAPI.createOrder(orderData);

      // Process payment based on selected method
      if (paymentMethod === 'stripe') {
        // This will be handled by the Stripe Elements form
        return;
      } else if (paymentMethod === 'razorpay') {
        await processRazorpayPayment(total, order.id, {
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          phone: data.phone,
        });
      }

      // If we get here, payment was successful (or COD)
      await handleOrderSuccess(order.id);
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStripePaymentSuccess = async (paymentIntentId: string) => {
    try {
      // Get the latest order or use the one from state
      const { data: orders } = await ordersAPI.getOrders();
      const latestOrder = orders[0];
      
      if (latestOrder) {
        await handleOrderSuccess(latestOrder.id);
      } else {
        throw new Error('Order not found');
      }
    } catch (error) {
      console.error('Error processing order success:', error);
      toast.error('Error processing your order. Please contact support.');
    }
  };

  const handleOrderSuccess = async (orderId: string) => {
    // Clear cart
    await clearCart();
    
    // Redirect to success page
    navigate(`/order-confirmation/${orderId}`);
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-8">
      {[1, 2, 3].map((stepNumber) => (
        <div key={stepNumber} className="flex flex-col items-center">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              step === stepNumber
                ? 'bg-primary text-white'
                : step > stepNumber
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {stepNumber}
          </div>
          <span className="text-sm mt-2">
            {stepNumber === 1 ? 'Address' : stepNumber === 2 ? 'Delivery' : 'Payment'}
          </span>
        </div>
      ))}
    </div>
  );

  const renderAddressStep = () => (
    <form onSubmit={handleSubmit(handleAddressSubmit)} className="space-y-6">
      <h2 className="text-2xl font-bold">Shipping Information</h2>
      
      {savedAddresses.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-medium">Saved Addresses</h3>
          <RadioGroup 
            value={selectedAddressId} 
            onValueChange={(value) => setSelectedAddressId(value)}
            className="space-y-2"
          >
            {savedAddresses.map((address) => (
              <div key={address.id} className="flex items-center space-x-3">
                <RadioGroupItem value={address.id} id={address.id} />
                <label 
                  htmlFor={address.id} 
                  className="flex-1 p-4 border rounded-lg cursor-pointer hover:border-primary transition-colors"
                >
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 text-primary mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">{address.name}</div>
                      <p className="text-sm text-gray-600">
                        {address.addressLine1}
                        {address.addressLine2 && `, ${address.addressLine2}`}
                        <br />
                        {address.city}, {address.state} {address.postalCode}
                        <br />
                        {address.country}
                        <br />
                        Phone: {address.phone}
                      </p>
                      {address.isDefault && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded">
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                </label>
              </div>
            ))}
          </RadioGroup>
          
          <div className="flex items-center pt-2">
            <RadioGroupItem 
              value="" 
              id="new-address" 
              checked={isNewAddress}
              onClick={() => setSelectedAddressId('')}
            />
            <label htmlFor="new-address" className="ml-2 font-medium">
              Add a new address
            </label>
          </div>
        </div>
      )}

      {isNewAddress && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FormInput
                id="firstName"
                label="First Name *"
                {...register('firstName')}
                error={errors.firstName?.message}
              />
            </div>
            <div>
              <FormInput
                id="lastName"
                label="Last Name *"
                {...register('lastName')}
                error={errors.lastName?.message}
              />
            </div>
          </div>

          <div>
            <FormInput
              id="email"
              type="email"
              label="Email *"
              {...register('email')}
              error={errors.email?.message}
            />
          </div>

          <div>
            <FormInput
              id="phone"
              type="tel"
              label="Phone *"
              {...register('phone')}
              error={errors.phone?.message}
            />
          </div>

          <div>
            <FormInput
              id="address"
              label="Address *"
              {...register('address')}
              error={errors.address?.message}
            />
          </div>

          <div>
            <FormInput
              id="address2"
              label="Apartment, suite, etc. (optional)"
              {...register('address2')}
              error={errors.address2?.message}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <FormInput
                id="city"
                label="City *"
                {...register('city')}
                error={errors.city?.message}
              />
            </div>
            <div>
              <FormInput
                id="state"
                label="State/Province *"
                {...register('state')}
                error={errors.state?.message}
              />
            </div>
            <div>
              <FormInput
                id="postalCode"
                label="Postal Code *"
                {...register('postalCode')}
                error={errors.postalCode?.message}
              />
            </div>
          </div>

          <div>
            <FormSelect
              id="country"
              label="Country *"
              {...register('country')}
              error={errors.country?.message}
              options={[
                { value: 'India', label: 'India' },
                { value: 'United States', label: 'United States' },
                { value: 'United Kingdom', label: 'United Kingdom' },
                { value: 'Canada', label: 'Canada' },
                { value: 'Australia', label: 'Australia' },
              ]}
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Checkbox 
              id="saveAddress" 
              {...register('saveAddress')}
            />
            <label
              htmlFor="saveAddress"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Save this information for next time
            </label>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Cart
        </Button>
        <Button type="submit" disabled={isProcessing}>
          {isProcessing ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : null}
          Continue to Delivery
        </Button>
      </div>
    </form>
  );

  const renderDeliveryStep = () => (
    <form onSubmit={handleSubmit(handleDeliverySubmit)} className="space-y-6">
      <h2 className="text-2xl font-bold">Delivery Method</h2>
      
      <div className="space-y-4">
        <div className="flex items-center p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
          <RadioGroupItem value="standard" id="standard" className="mr-3" />
          <label htmlFor="standard" className="flex-1 cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Standard Delivery</h3>
                <p className="text-sm text-gray-600">3-5 business days</p>
              </div>
              <span className="font-medium">Free</span>
            </div>
          </label>
        </div>

        <div className="flex items-center p-4 border rounded-lg hover:border-primary transition-colors cursor-pointer">
          <RadioGroupItem value="express" id="express" className="mr-3" />
          <label htmlFor="express" className="flex-1 cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Express Delivery</h3>
                <p className="text-sm text-gray-600">1-2 business days</p>
              </div>
              <span className="font-medium">₹99.00</span>
            </div>
          </label>
        </div>
      </div>

      <div className="pt-4">
        <h3 className="font-medium mb-2">Delivery Instructions (Optional)</h3>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
          rows={3}
          placeholder="Add special instructions for delivery"
          {...register('deliveryInstructions')}
        ></textarea>
      </div>

      <div className="flex justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep(1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Address
        </Button>
        <Button type="submit" disabled={isProcessing}>
          {isProcessing ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : null}
          Continue to Payment
        </Button>
      </div>
    </form>
  );

  const renderPaymentStep = () => (
    <form onSubmit={handleSubmit(handlePaymentSubmit)} className="space-y-6">
      <h2 className="text-2xl font-bold">Payment Method</h2>
      
      <div className="space-y-4">
        <div 
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            paymentMethod === 'stripe' ? 'border-primary bg-blue-50' : 'hover:border-gray-400'
          }`}
          onClick={() => setPaymentMethod('stripe')}
        >
          <div className="flex items-center">
            <RadioGroupItem 
              value="stripe" 
              id="stripe" 
              checked={paymentMethod === 'stripe'}
              className="mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <label htmlFor="stripe" className="font-medium cursor-pointer">
                  Credit/Debit Card
                </label>
                <div className="flex space-x-2">
                  <img src="/images/visa.png" alt="Visa" className="h-6" />
                  <img src="/images/mastercard.png" alt="Mastercard" className="h-6" />
                  <img src="/images/amex.png" alt="American Express" className="h-6" />
                </div>
              </div>
              {paymentMethod === 'stripe' && (
                <div className="mt-4">
                  {clientSecret ? (
                    <Elements 
                      stripe={stripePromise} 
                      options={{
                        clientSecret,
                        appearance: {
                          theme: 'stripe',
                          variables: {
                            colorPrimary: '#2563eb',
                            colorBackground: '#ffffff',
                            colorText: '#1f2937',
                            fontFamily: 'Inter, system-ui, sans-serif',
                            spacingUnit: '4px',
                            borderRadius: '6px',
                          },
                        },
                      }}
                    >
                      <CheckoutForm 
                        onSuccess={handleStripePaymentSuccess}
                        onError={(error) => {
                          console.error('Stripe error:', error);
                          toast.error('Payment failed. Please try again.');
                        }}
                      />
                    </Elements>
                  ) : (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div 
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            paymentMethod === 'razorpay' ? 'border-primary bg-blue-50' : 'hover:border-gray-400'
          }`}
          onClick={() => setPaymentMethod('razorpay')}
        >
          <div className="flex items-center">
            <RadioGroupItem 
              value="razorpay" 
              id="razorpay" 
              checked={paymentMethod === 'razorpay'}
              className="mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <label htmlFor="razorpay" className="font-medium cursor-pointer">
                  Razorpay
                </label>
                <img src="/images/razorpay.png" alt="Razorpay" className="h-6" />
              </div>
              {paymentMethod === 'razorpay' && (
                <p className="mt-2 text-sm text-gray-600">
                  You will be redirected to Razorpay to complete your payment securely.
                </p>
              )}
            </div>
          </div>
        </div>

        <div 
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            paymentMethod === 'cod' ? 'border-primary bg-blue-50' : 'hover:border-gray-400'
          }`}
          onClick={() => setPaymentMethod('cod')}
        >
          <div className="flex items-center">
            <RadioGroupItem 
              value="cod" 
              id="cod" 
              checked={paymentMethod === 'cod'}
              className="mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <label htmlFor="cod" className="font-medium cursor-pointer">
                  Cash on Delivery (COD)
                </label>
                <Truck className="w-5 h-5 text-gray-500" />
              </div>
              {paymentMethod === 'cod' && (
                <p className="mt-2 text-sm text-gray-600">
                  Pay with cash upon delivery. Additional charges may apply.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4">
        <h3 className="font-medium mb-2">Order Notes (Optional)</h3>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
          rows={3}
          placeholder="Notes about your order, e.g., special delivery instructions"
          {...register('orderNotes')}
        ></textarea>
      </div>

      <div className="flex justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep(2)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Delivery
        </Button>
        <Button 
          type="submit" 
          disabled={isProcessing || (paymentMethod === 'stripe' && !clientSecret)}
          className="min-w-[150px]"
        >
          {isProcessing ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CreditCard className="w-4 h-4 mr-2" />
          )}
          {paymentMethod === 'cod' ? 'Place Order' : 'Pay Now'}
        </Button>
      </div>
    </form>
  );

  const renderOrderSummary = () => (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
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
                    ₹{((item.product.discountedPrice || item.product.price) * item.quantity).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-₹{discount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (isCartLoading) {
    return (
      <div className="container mx-auto py-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-600 mb-6">Looks like you haven't added any items to your cart yet.</p>
        <Button onClick={() => navigate('/')}>Continue Shopping</Button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-8 min-h-screen">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {renderStepIndicator()}
            
            {step === 1 && renderAddressStep()}
            {step === 2 && renderDeliveryStep()}
            {step === 3 && renderPaymentStep()}
          </div>
          
          <div className="lg:col-span-1">
            {renderOrderSummary()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
