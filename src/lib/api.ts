import axios from 'axios';
import { toast } from 'react-hot-toast';

// Create axios instance with base URL from environment variables
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api',
  withCredentials: false, // Disable credentials for mock server
  headers: {
    'Content-Type': 'application/json',
    'Authorization': localStorage.getItem('token') ? `Bearer ${localStorage.getItem('token')}` : '',
  },
});

// Add token to requests if available
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add a request interceptor to ensure all request URLs end with a slash (except for POST/PUT/DELETE endpoints)
api.interceptors.request.use(config => {
  // Only add trailing slash for GET requests, not for POST/PUT/DELETE
  // Don't add slash if URL already has one or is an external URL
  if (config.url && 
      !config.url.startsWith('http') && 
      !config.url.endsWith('/') &&
      config.method?.toLowerCase() === 'get') {
    config.url += '/';
  }
  return config;
});

// Request interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    
    // Don't show toast for 401 errors (handled by auth flow)
    if (error.response?.status !== 401) {
      toast.error(message);
    }
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  
  register: (userData: { name: string; email: string; password: string }) => 
    api.post('/auth/signup', userData),
    
  getMe: () => api.get('/auth/me'),
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Products API
export const productsAPI = {
  getProducts: (params: Record<string, any> = {}) => 
    api.get('/products', { params }),
    
  getProduct: (id: string) => 
    api.get(`/products/${id}`),
    
  getFeaturedProducts: () => 
    api.get('/products/featured'),
    
  getRelatedProducts: (id: string) => 
    api.get(`/products/${id}/related`),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart'),
  
  addToCart: (productId: string, quantity: number = 1) => 
    api.post('/cart', { productId, quantity }),
    
  updateCartItem: (itemId: string, quantity: number) => 
    api.put(`/cart/${itemId}`, { quantity }),
    
  removeFromCart: (itemId: string) => 
    api.delete(`/cart/${itemId}`),
    
  clearCart: () => 
    api.delete('/cart'),
};

// Wishlist API
export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist'),
  
  addToWishlist: (productId: string) => 
    api.post('/wishlist', { productId }),
    
  removeFromWishlist: (itemId: string) => 
    api.delete(`/wishlist/${itemId}`),
    
  moveToCart: (itemId: string) => 
    api.post(`/wishlist/${itemId}/move-to-cart`),
};

// Orders API
export const ordersAPI = {
  createOrder: (orderData: any) => 
    api.post('/orders', orderData),
    
  getOrders: () => 
    api.get('/orders'),
    
  getOrder: (id: string) => 
    api.get(`/orders/${id}`),
    
  createPaymentIntent: (amount: number) => 
    api.post('/orders/create-payment-intent', { amount }),
    
  createRazorpayOrder: (orderData: any) =>
    api.post('/orders/create-razorpay-order', orderData),
    
  verifyRazorpayPayment: (paymentData: any) =>
    api.post('/orders/verify-razorpay-payment', paymentData),
};

export default api;
