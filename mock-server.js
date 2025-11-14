import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();

// In-memory data storage
const PORT = 5000;

// Simple token system
const generateToken = (userId) => `mock-token-${userId}-${Date.now()}`;

// Mock database
let users = [
  {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'user',
    is_verified: true,
    address: '123 Test St, Test City',
    phone: '1234567890'
  },
  {
    id: '2',
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    is_verified: true,
    address: '456 Admin Ave, Admin City',
    phone: '9876543210'
  }
];

let products = [
  {
    id: 'p1',
    name: 'Classic White T-Shirt',
    description: 'Comfortable white cotton t-shirt for everyday wear. Made from 100% organic cotton.',
    price: 29.99,
    category: 'T-Shirts',
    image: 'https://via.placeholder.com/300',
    stock: 50,
    rating: 4.5,
    reviews: 128,
    colors: ['white', 'black', 'gray', 'navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 'p2',
    name: 'Slim Fit Jeans',
    description: 'Classic slim fit jeans with a modern cut. Perfect for casual outings.',
    price: 59.99,
    category: 'Pants',
    image: 'https://via.placeholder.com/300',
    stock: 30,
    rating: 4.7,
    reviews: 215,
    colors: ['blue', 'black', 'gray'],
    sizes: ['28', '30', '32', '34', '36'],
    featured: true
  },
  {
    id: 'p3',
    name: 'Casual Blazer',
    description: 'Lightweight blazer suitable for both office and casual wear.',
    price: 89.99,
    category: 'Jackets',
    image: 'https://via.placeholder.com/300',
    stock: 15,
    rating: 4.8,
    reviews: 89,
    colors: ['navy', 'black', 'gray'],
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 'p4',
    name: 'Cotton Polo Shirt',
    description: 'Classic polo shirt made from premium cotton. Perfect for a smart casual look.',
    price: 39.99,
    category: 'Shirts',
    image: 'https://via.placeholder.com/300',
    stock: 45,
    rating: 4.6,
    reviews: 176,
    colors: ['white', 'black', 'navy', 'red'],
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'p5',
    name: 'Chino Pants',
    description: 'Versatile chino pants that can be dressed up or down.',
    price: 49.99,
    category: 'Pants',
    image: 'https://via.placeholder.com/300',
    stock: 25,
    rating: 4.4,
    reviews: 92,
    colors: ['beige', 'navy', 'olive'],
    sizes: ['30', '32', '34', '36']
  },
  {
    id: 'p6',
    name: 'Denim Jacket',
    description: 'Classic denim jacket for a timeless casual look.',
    price: 69.99,
    category: 'Jackets',
    image: 'https://via.placeholder.com/300',
    stock: 18,
    rating: 4.7,
    reviews: 143,
    colors: ['blue', 'black'],
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true
  },
  {
    id: 'p7',
    name: 'Linen Shirt',
    description: 'Breathable linen shirt perfect for summer.',
    price: 54.99,
    category: 'Shirts',
    image: 'https://via.placeholder.com/300',
    stock: 22,
    rating: 4.5,
    reviews: 87,
    colors: ['white', 'beige', 'light blue'],
    sizes: ['S', 'M', 'L']
  },
  {
    id: 'p8',
    name: 'Cargo Pants',
    description: 'Functional cargo pants with multiple pockets.',
    price: 59.99,
    category: 'Pants',
    image: 'https://via.placeholder.com/300',
    stock: 20,
    rating: 4.3,
    reviews: 64,
    colors: ['khaki', 'black', 'olive'],
    sizes: ['30', '32', '34', '36']
  }
];

let cart = {};
let orders = [];

app.use(cors());
app.use(bodyParser.json());

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  
  const userId = token.replace('mock-token-', '').split('-')[0];
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  req.user = user;
  next();
};

// Auth Endpoints
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  if (users.some(u => u.email === email)) {
    return res.status(400).json({ success: false, message: 'Email already exists' });
  }
  
  const newUser = {
    id: String(users.length + 1),
    name,
    email,
    password,
    role: 'user',
    is_verified: false,
    address: '',
    phone: ''
  };
  
  users.push(newUser);
  const { password: _, ...userData } = newUser;
  
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    user: userData
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  
  if (!user || user.password !== password) {
    return res.status(401).json({ 
      success: false,
      message: 'Invalid email or password'
    });
  }
  
  const token = generateToken(user.id);
  const { password: _, ...userData } = user;
  
  res.json({
    success: true,
    token,
    user: userData
  });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const { password, ...userData } = req.user;
  res.json({ success: true, user: userData });
});

// Product Endpoints
app.get('/api/products', (req, res) => {
  res.json({ success: true, products });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

// Cart Endpoints
app.get('/api/cart', authenticate, (req, res) => {
  const userCart = cart[req.user.id] || [];
  res.json({ success: true, items: userCart });
});

app.post('/api/cart', authenticate, (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  
  if (!cart[req.user.id]) {
    cart[req.user.id] = [];
  }
  
  const existingItem = cart[req.user.id].find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart[req.user.id].push({ productId, quantity, product });
  }
  
  res.json({ success: true, items: cart[req.user.id] });
});

// Order Endpoints
app.post('/api/orders', authenticate, (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  
  if (!items || !items.length) {
    return res.status(400).json({ success: false, message: 'No items in order' });
  }
  
  const order = {
    id: `order-${Date.now()}`,
    userId: req.user.id,
    items: items.map(item => ({
      ...item,
      product: products.find(p => p.id === item.productId) || null
    })),
    total: items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0),
    status: 'pending',
    shippingAddress: shippingAddress || req.user.address,
    paymentMethod: paymentMethod || 'cod',
    createdAt: new Date().toISOString()
  };
  
  orders.push(order);
  res.status(201).json({ success: true, order });
});

app.get('/api/orders', authenticate, (req, res) => {
  const userOrders = orders.filter(order => order.userId === req.user.id);
  res.json({ success: true, orders: userOrders });
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`Mock server is running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('AUTH:');
  console.log('- POST   /api/auth/register');
  console.log('- POST   /api/auth/login');
  console.log('- GET    /api/auth/me (requires Authorization header)');
  console.log('\nPRODUCTS:');
  console.log('- GET    /api/products');
  console.log('- GET    /api/products/:id');
  console.log('\nCART:');
  console.log('- GET    /api/cart (requires auth)');
  console.log('- POST   /api/cart (requires auth)');
  console.log('\nORDERS:');
  console.log('- GET    /api/orders (requires auth)');
  console.log('- POST   /api/orders (requires auth)');
});
