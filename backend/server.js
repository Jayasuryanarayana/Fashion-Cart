const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

// --- Middleware ---
app.use(cors()); // Allow cross-origin requests (from our React app)
app.use(express.json()); // Parse JSON bodies

// --- In-Memory "Database" ---
// We'll start with this. We can migrate to MongoDB in a later step.
const mockProducts = [
  { id: 1, name: 'Classic Vibe Tee', price: 25.00, imageUrl: 'https://placehold.co/400x400/purple/white?text=Vibe+Tee' },
  { id: 2, name: 'Eco-Friendly Water Bottle', price: 18.50, imageUrl: 'https://placehold.co/400x400/green/white?text=Vibe+Bottle' },
  { id: 3, name: 'Minimalist Vibe Hoodie', price: 55.00, imageUrl: 'https://placehold.co/400x400/333/white?text=Vibe+Hoodie' },
  { id: 4, name: 'Vibe-Check Dad Hat', price: 22.00, imageUrl: 'https://placehold.co/400x400/orange/white?text=Vibe+Hat' },
  { id: 5, name: 'Aesthetic Tote Bag', price: 15.00, imageUrl: 'https://placehold.co/400x400/blue/white?text=Vibe+Tote' },
];

let cart = []; // This will store items like { id: 1, productId: 2, name: '...', price: 18.50, quantity: 1 }
let cartItemIdCounter = 1;

// --- API Endpoints ---

/**
 * [GET] /api/products
 * Retrieves the list of all available products.
 */
app.get('/api/products', (req, res) => {
  res.json(mockProducts);
});

/**
 * [GET] /api/cart
 * Retrieves all items currently in the cart.
 */
app.get('/api/cart', (req, res) => {
  // TODO: Step 2
  // Calculate total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ items: cart, total: total.toFixed(2) });
});

/**
 * [POST] /api/cart
 * Adds a product to the cart.
 * Expects body: { productId, quantity }
 */
app.post('/api/cart', (req, res) => {
  // TODO: Step 2
  console.log('Request body:', req.body);
  const { productId, quantity } = req.body;
  
  if (!productId || !quantity || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid request. productId and quantity > 0 are required.' });
  }

  const product = mockProducts.find(p => p.id === parseInt(productId));
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  // Check if item is already in cart
  const existingItem = cart.find(item => item.productId === product.id);
  
  if (existingItem) {
    // Update quantity
    existingItem.quantity += parseInt(quantity);
    res.status(200).json(existingItem);
  } else {
    // Add new item
    const newCartItem = {
      id: cartItemIdCounter++,
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: parseInt(quantity),
    };
    cart.push(newCartItem);
    res.status(201).json(newCartItem);
  }
});

/**
 * [DELETE] /api/cart/:id
 * Removes a product from the cart by its *cart item ID*.
 */
app.delete('/api/cart/:id', (req, res) => {
  // TODO: Step 3
  const cartItemId = parseInt(req.params.id);
  const itemIndex = cart.findIndex(item => item.id === cartItemId);
  
  if (itemIndex > -1) {
    cart.splice(itemIndex, 1);
    res.status(204).send(); // No Content
  } else {
    res.status(404).json({ message: 'Cart item not found.' });
  }
});

/**
 * [POST] /api/checkout
 * "Checks out" the cart. Clears the cart and returns a mock receipt.
 * Expects body: { name, email }
 */
app.post('/api/checkout', (req, res) => {
  // TODO: Step 4
  const { name, email } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required for checkout.' });
  }
  
  if (cart.length === 0) {
    return res.status(400).json({ message: 'Cannot checkout with an empty cart.' });
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  const mockReceipt = {
    receiptId: `R-${Date.now()}`,
    customerName: name,
    customerEmail: email,
    items: [...cart], // Create a copy of the cart items
    total: total.toFixed(2),
    timestamp: new Date().toISOString(),
  };

  // Clear the cart
  cart = [];
  cartItemIdCounter = 1;
  
  res.status(200).json(mockReceipt);
});


// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
