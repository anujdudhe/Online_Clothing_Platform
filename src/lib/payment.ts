import { loadStripe, Stripe } from '@stripe/stripe-js';
import { toast } from 'react-hot-toast';
import { ordersAPI } from './api';

let stripePromise: Promise<Stripe | null>;

export const initializeStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');
  }
  return stripePromise;
};

export const processStripePayment = async (amount: number, orderId: string) => {
  try {
    // 1. Create payment intent on the server
    const { data: { clientSecret } } = await ordersAPI.createPaymentIntent(amount);
    
    // 2. Initialize Stripe
    const stripe = await initializeStripe();
    if (!stripe) {
      throw new Error('Stripe failed to initialize');
    }

    // 3. Confirm the payment
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: undefined, // Will be handled by Stripe Elements
        billing_details: {
          name: 'Customer Name', // Will be replaced with actual user data
        },
      },
    });

    if (error) {
      throw error;
    }

    if (paymentIntent.status === 'succeeded') {
      return { success: true, paymentIntent };
    }
    
    return { success: false, error: 'Payment failed' };
  } catch (error: any) {
    console.error('Payment error:', error);
    toast.error(error.message || 'Payment processing failed');
    throw error;
  }
};

export const processRazorpayPayment = async (amount: number, orderId: string, user: any) => {
  try {
    // 1. Create order on the server
    const { data: { order } } = await ordersAPI.createRazorpayOrder({
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: orderId,
    });

    // 2. Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    
    return new Promise((resolve, reject) => {
      script.onload = () => {
        // @ts-ignore
        const rzp = new window.Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: order.amount,
          currency: order.currency,
          name: 'VastraVerse',
          description: `Order #${order.receipt}`,
          order_id: order.id,
          handler: function (response: any) {
            resolve({ success: true, response });
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone || '',
          },
          notes: {
            order_id: order.receipt,
          },
          theme: {
            color: '#4f46e5',
          },
        });

        rzp.on('payment.failed', function (response: any) {
          reject(new Error(response.error.description || 'Payment failed'));
        });

        rzp.open();
      };

      script.onerror = () => {
        reject(new Error('Failed to load Razorpay SDK'));
      };

      document.body.appendChild(script);
    });
  } catch (error: any) {
    console.error('Razorpay error:', error);
    toast.error(error.message || 'Payment processing failed');
    throw error;
  }
};
