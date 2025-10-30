import React, { useState, useEffect, useCallback } from 'react';
// This is the new line:
import { mockApi } from './mockApi.js'; // Corrected path to remove api/ folder

// --- Helper Components ---

/**
 * A small spinner for buttons
 */
const Spinner = () => (
  <svg
    className="mr-2 h-4 w-4 animate-spin text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

/**
 * A skeleton card for loading products
 */
const ProductSkeleton = () => (
  <div className="animate-pulse rounded-lg border border-gray-200 bg-white shadow-sm">
    <div className="aspect-video w-full rounded-t-lg bg-gray-200"></div>
    <div className="p-4">
      <div className="mb-2 h-4 w-3/4 rounded bg-gray-200"></div>
      <div className="mb-4 h-4 w-1/4 rounded bg-gray-200"></div>
      <div className="h-9 w-full rounded bg-gray-200"></div>
    </div>
  </div>
);

/**
 * A "floating text" toast notification
 */
const Toast = ({ message, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 3000); // Auto-dismiss after 3 seconds
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className="fixed bottom-5 right-5 z-50 animate-slideInBottom rounded-lg bg-gray-900 px-4 py-3 text-white shadow-lg"
      role="alert"
    >
      <div className="flex items-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="mr-3 h-5 w-5 text-green-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState('products');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);

  // New granular loading states
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [processingItemId, setProcessingItemId] = useState(null); // For Add/Remove
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // New UI/UX states
  const [toastMessage, setToastMessage] = useState(null);
  const [cartAnimate, setCartAnimate] = useState(false);

  // --- Global Styles & Animations ---
  const GlobalStyles = () => (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
      
      body {
        font-family: 'Inter', sans-serif;
      }
      
      @keyframes jiggle {
        0%, 100% { transform: scale(1); }
        25% { transform: scale(0.9) rotate(-3deg); }
        75% { transform: scale(1.1) rotate(3deg); }
      }
      
      .animate-jiggle {
        animation: jiggle 0.5s ease-in-out;
      }

      @keyframes slideInBottom {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .animate-slideInBottom {
        animation: slideInBottom 0.3s ease-out forwards;
      }
    `}</style>
  );

  // --- Data Fetching ---

  // Use useCallback to memoize fetchCart
  const fetchCart = useCallback(async () => {
    try {
      setError(null);
      // USE MOCK API (replaces fetch)
      const data = await mockApi.getCart();
      setCart(data);
    } catch (e) {
      setError(e.message);
      console.error(e);
    }
  }, []);

  // Fetch products on initial load
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoadingProducts(true);
        setError(null);
        // USE MOCK API (replaces fetch)
        const data = await mockApi.getProducts();
        setProducts(data);
      } catch (e) {
        setError('Failed to fetch products from mock API.');
        console.error(e);
      } finally {
        setIsLoadingProducts(false);
      }
    };
    fetchProducts();
    fetchCart(); // Also fetch cart on load to get initial count
  }, [fetchCart]);

  // Fetch cart whenever the view changes to 'cart' or 'checkout'
  useEffect(() => {
    if (view === 'cart' || view === 'checkout') {
      fetchCart();
    }
  }, [view, fetchCart]);

  // --- Event Handlers ---

  const handleAddToCart = async (productId, quantity) => {
    setProcessingItemId(productId);
    try {
      setError(null);
      // USE MOCK API (replaces fetch)
      const data = await mockApi.addToCart(productId, quantity);
      setCart(data); // Update cart state with new data
      
      // Trigger UI feedback
      setToastMessage('Added to cart!');
      setCartAnimate(true);
      setTimeout(() => setCartAnimate(false), 500); // Reset jiggle animation
    } catch (e) {
      setError(e.message);
      console.error(e);
    } finally {
      setProcessingItemId(null);
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    setProcessingItemId(cartItemId);
    try {
      setError(null);
      // USE MOCK API (replaces fetch)
      const data = await mockApi.removeFromCart(cartItemId);
      setCart(data); // Update cart state
    } catch (e) {
      setError(e.message);
      console.error(e);
    } finally {
      setProcessingItemId(null);
    }
  };

  const handleSubmitCheckout = async (customerDetails) => {
    setIsCheckingOut(true);
    try {
      setError(null);
      // USE MOCK API (replaces fetch)
      const receiptData = await mockApi.checkout(customerDetails);

      setReceipt(receiptData);
      setCart({ items: [], total: 0 }); // Clear local cart
      setView('products');
    } catch (e) {
      setError(e.message);
      console.error(e);
    } finally {
      setIsCheckingOut(false);
    }
  };

  // --- Render Logic ---

  const renderView = () => {
    // Show skeletons on initial load
    if (isLoadingProducts) {
      return (
        <div>
          <h1 className="mb-6 text-3xl font-extrabold text-gray-900">Our Products</h1>
          {/* Updated to 4 columns and 8 skeletons */}
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      );
    }

    switch (view) {
      case 'cart':
        return (
          <CartView
            cart={cart}
            processingItemId={processingItemId}
            onRemove={handleRemoveFromCart}
            onCheckout={() => setView('checkout')}
            onNavigate={setView}
          />
        );
      case 'checkout':
        return (
          <CheckoutForm
            cart={cart}
            onSubmit={handleSubmitCheckout}
            onBack={() => setView('cart')}
            isCheckingOut={isCheckingOut}
          />
        );
      case 'products':
      default:
        return (
          <ProductList
            products={products}
            onAddToCart={handleAddToCart}
            processingItemId={processingItemId}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      <GlobalStyles />
      <Header
        cartItemCount={cart.items.reduce((sum, item) => sum + item.quantity, 0)}
        setView={setView}
        cartAnimate={cartAnimate}
      />
      
      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      <main className="mx-auto max-w-7xl p-4 md:p-8">
        {renderView()}
      </main>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
      
      {toastMessage && (
        <Toast
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}

// --- Child Components ---

function Header({ cartItemCount, setView, cartAnimate }) {
  return (
    <header className="sticky top-0 z-10 bg-white/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div
            className="cursor-pointer text-2xl font-bold text-indigo-600"
            onClick={() => setView('products')}
          >
            Vibe Commerce
          </div>
          <button
            onClick={() => setView('cart')}
            className={`relative rounded-full p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              cartAnimate ? 'animate-jiggle' : ''
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
              />
            </svg>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}

function ProductList({ products, onAddToCart, processingItemId }) {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-extrabold text-gray-900">Our Products</h1>
      {/* Updated to 4 columns for a better fit with 8 items */}
      <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
            processingItemId={processingItemId}
          />
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product, onAddToCart, processingItemId }) {
  const [quantity, setQuantity] = useState(1);
  const isProcessing = processingItemId === product.id;

  const handleAdd = () => {
    onAddToCart(product.id, quantity);
  };

  return (
    // ADDED floating effect: hover:-translate-y-1 and hover:shadow-xl
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl">
      <div className="aspect-video overflow-hidden bg-gray-200">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-all duration-300 ease-in-out group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://placehold.co/400x400/gray/white?text=Image+Error';
          }}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
        <p className="mt-1 text-md font-medium text-gray-700">${product.price.toFixed(2)}</p>
        <div className="mt-4 flex items-center space-x-2">
          <label
            htmlFor={`quantity-${product.id}`}
            className="text-sm font-medium text-gray-700"
          >
            Qty:
          </label>
          <input
            type="number"
            id={`quantity-${product.id}`}
            name="quantity"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-16 rounded-md border border-gray-300 p-1.5 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <button
          onClick={handleAdd}
          disabled={isProcessing}
          className="mt-4 flex w-full items-center justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 font-semibold text-white shadow-sm transition-all duration-150 ease-in-out hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {isProcessing ? (
            <>
              <Spinner />
              Adding...
            </>
          ) : (
            'Add to Cart'
          )}
        </button>
      </div>
    </div>
  );
}

function CartView({ cart, processingItemId, onRemove, onCheckout, onNavigate }) {
  if (cart.items.length === 0) {
    return (
      <div className="text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="mx-auto h-12 w-12 text-gray-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
          />
        </svg>
        <h1 className="mt-4 text-3xl font-extrabold text-gray-900">Your Cart is Empty</h1>
        <p className="mt-2 text-lg text-gray-600">
          Looks like you haven't added anything yet.
        </p>
        <button
          onClick={() => onNavigate('products')}
          className="mt-6 rounded-md bg-indigo-600 py-2 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-3 lg:gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-extrabold text-gray-900">Your Cart</h1>
        <ul role="list" className="mt-6 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm">
          {cart.items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onRemove={onRemove}
              processingItemId={processingItemId}
            />
          ))}
        </ul>
      </div>

      <div className="mt-6 lg:mt-0 lg:col-span-1">
        <div className="sticky top-24 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-lg font-bold text-gray-900">Total:</span>
            <span className="text-2xl font-extrabold text-gray-900">${cart.total}</span>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Shipping and taxes calculated at checkout.
          </p>
          <button
            onClick={onCheckout}
            className="mt-6 w-full rounded-md bg-green-600 py-3 px-6 text-base font-semibold text-white shadow-sm transition-all duration-150 ease-in-out hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Proceed to Checkout
          </button>
          <button
            onClick={() => onNavigate('products')}
            className="mt-4 w-full text-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            or Continue Shopping &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

function CartItem({ item, onRemove, processingItemId }) {
  const isProcessing = processingItemId === item.id;
  return (
    <li className="flex items-center space-x-4 p-4 sm:p-6">
      <img
        src={item.imageUrl}
        alt={item.name}
        className="h-24 w-24 rounded-md border border-gray-200 object-cover"
        onError={(e) => {
          e.target.src = 'https://placehold.co/100x100/gray/white?text=Image';
        }}
      />
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
        <p className="text-gray-600">Qty: {item.quantity}</p>
        <p className="text-gray-600">${item.price.toFixed(2)} each</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-semibold text-gray-900">
          ${(item.price * item.quantity).toFixed(2)}
        </p>
        <button
          onClick={() => onRemove(item.id)}
          disabled={isProcessing}
          className="mt-2 flex items-center text-sm font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:text-gray-400"
        >
          {isProcessing ? (
            <svg
              className="mr-1 h-4 w-4 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="mr-1 h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.54 0c-.265 0-.53 0-.796.01l-2.115 16.071a2.25 2.25 0 002.244 2.077h8.56a2.25 2.25 0 002.244-2.077L19.23 5.79m-14.456 0a48.108 48.108 0 013.478-.397m12.54 0c.265 0 .53 0 .796.01"
              />
            </svg>
          )}
          Remove
        </button>
      </div>
    </li>
  );
}

function CheckoutForm({ cart, onSubmit, onBack, isCheckingOut }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email) {
      onSubmit({ name, email });
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-lg bg-white p-8 shadow-lg">
      <button
        onClick={onBack}
        className="mb-4 text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        &larr; Back to Cart
      </button>
      <h1 className="mb-6 text-3xl font-extrabold text-gray-900">Checkout</h1>
      <div className="mb-6 rounded-md border border-gray-200 bg-gray-50 p-4">
        <h3 className="text-lg font-semibold text-gray-800">Order Summary</h3>
        <p className="text-gray-600">{cart.items.length} item(s)</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">Total: ${cart.total}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 p-3 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 p-3 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={isCheckingOut}
          className="flex w-full items-center justify-center rounded-md bg-indigo-600 py-3 px-6 font-semibold text-white shadow-sm transition-all duration-150 ease-in-out hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {isCheckingOut ? (
            <>
              <Spinner />
              Placing Order...
            </>
          ) : (
            'Place Mock Order'
          )}
        </button>
      </form>
    </div>
  );
}

function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md animate-slideInBottom rounded-lg bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-gray-900">Order Successful!</h2>
          <p className="mt-2 text-sm text-gray-600">
            Thank you for your purchase, {receipt.customerName}!
          </p>
        </div>

        <div className="mt-6 space-y-2 text-sm">
          <p>
            <strong>Receipt ID:</strong> {receipt.receiptId}
          </p>
          <p>
            <strong>Total Paid:</strong>
            <span className="ml-1 text-lg font-bold">${receipt.total}</span>
          </p>
          <p>A confirmation has been sent to {receipt.customerEmail}.</p>
        </div>

        <div className="mt-6 border-t pt-4">
          <h4 className="mb-2 font-semibold text-gray-800">Items Purchased:</h4>
          <ul className="max-h-40 divide-y divide-gray-200 overflow-y-auto">
            {receipt.items.map((item) => (
              <li key={item.id} className="flex justify-between py-2 text-sm">
                <span>
                  {item.name} (x{item.quantity})
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full rounded-md bg-indigo-600 py-2 px-4 font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function ErrorMessage({ message, onClose }) {
  return (
    <div className="mx-auto max-w-7xl p-4">
      <div
        className="relative rounded-lg border border-red-400 bg-red-100 px-4 py-3 text-red-700"
        role="alert"
      >
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{message}</span>
        <button onClick={onClose} className="absolute top-0 bottom-0 right-0 px-4 py-3">
          <span className="text-xl">&times;</span>
        </button>
      </div>
    </div>
  );
}


