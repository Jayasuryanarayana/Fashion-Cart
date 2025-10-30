// This file simulates our backend.
// We're adding more products here as you requested!

const mockProducts = [
  {
    id: 1,
    name: 'Classic White Tee',
    price: 25.0,
    imageUrl: 'https://placehold.co/400x400/F0F0F0/333?text=White+Tee',
  },
  {
    id: 2,
    name: 'Vintage Denim Jacket',
    price: 85.0,
    imageUrl: 'https://placehold.co/400x400/5A67D8/FFF?text=Denim+Jacket',
  },
  {
    id: 3,
    name: 'Leather Biker Boots',
    price: 150.0,
    imageUrl: 'https://placehold.co/400x400/333/FFF?text=Biker+Boots',
  },
  {
    id: 4,
    name: 'Minimalist Gold Watch',
    price: 220.0,
    imageUrl: 'https://placehold.co/400x400/F7D02C/333?text=Gold+Watch',
  },
  {
    id: 5,
    name: 'Cozy Knit Scarf',
    price: 40.0,
    imageUrl: 'https://placehold.co/400x400/E53E3E/FFF?text=Knit+Scarf',
  },
  {
    id: 6,
    name: 'Slim-Fit Chinos',
    price: 60.0,
    imageUrl: 'https://placehold.co/400x400/D69E2E/FFF?text=Slim+Chinos',
  },
  {
    id: 7,
    name: 'Wayfarer Sunglasses',
    price: 130.0,
    imageUrl: 'https://placehold.co/400x400/4A5568/FFF?text=Sunglasses',
  },
  {
    id: 8,
    name: 'Canvas Tote Bag',
    price: 35.0,
    imageUrl: 'https://placehold.co/400x400/F7FAFC/333?text=Tote+Bag',
  },
];

// We simulate a database for the cart
let cartItems = [];
let cartTotal = 0;
let nextCartItemId = 1;

// Helper to calculate total
const calculateTotal = () => {
  cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2);
};

// Simulates network delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The mock API object
export const mockApi = {
  getProducts: async () => {
    await delay(500);
    return [...mockProducts];
  },

  getCart: async () => {
    await delay(300);
    return { items: [...cartItems], total: cartTotal };
  },

  addToCart: async (productId, quantity) => {
    await delay(400);
    const product = mockProducts.find((p) => p.id === productId);
    if (!product) throw new Error('Product not found');

    const existingItem = cartItems.find((item) => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cartItems.push({
        id: nextCartItemId++,
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: quantity,
      });
    }
    calculateTotal();
    return { items: [...cartItems], total: cartTotal };
  },

  removeFromCart: async (cartItemId) => {
    await delay(400);
    cartItems = cartItems.filter((item) => item.id !== cartItemId);
    calculateTotal();
    return { items: [...cartItems], total: cartTotal };
  },

  checkout: async (customerDetails) => {
    await delay(1000);
    if (!customerDetails.name || !customerDetails.email) {
      throw new Error('Customer details are missing.');
    }
    
    const receipt = {
      receiptId: `MOCK-${Date.now()}`,
      customerName: customerDetails.name,
      customerEmail: customerDetails.email,
      items: [...cartItems],
      total: cartTotal,
      timestamp: new Date().toISOString(),
    };
    
    // Clear the cart
    cartItems = [];
    cartTotal = 0;
    
    return receipt;
  },
};
