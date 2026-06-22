import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import FoodCatalog from './components/FoodCatalog';
import BookingModal from './components/BookingModal';
import AdminPanel from './components/AdminPanel';
import ContactSection from './components/ContactSection';
import { dbService } from './firebase';
import { ShoppingBag, Trash2, X, Plus, Minus, Info } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  
  const [activeTab, setActiveTab] = useState('menu'); // 'menu', 'contact', 'admin'
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  
  // Database States
  const [foods, setFoods] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Apply and persist theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch foods and bookings on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        const fetchedFoods = await dbService.getFoods();
        setFoods(fetchedFoods);
        
        const fetchedBookings = await dbService.getBookings();
        setBookings(fetchedBookings);
      } catch (error) {
        console.error('Failed to load database content:', error);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);
const loadBookings = async () => {

  const data =
    await dbService.getBookings();

  setBookings(data);

};
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Cart Operations
  const handleAddToCart = (food) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === food.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...food, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (foodId) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === foodId);
      if (!existing) return prevCart;
      if (existing.quantity === 1) {
        return prevCart.filter((item) => item.id !== foodId);
      }
      return prevCart.map((item) =>
        item.id === foodId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const handleClearCartItem = (foodId) => {
    setCart(prev => prev.filter(item => item.id !== foodId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Database updates triggered from Admin Panel
  const handleAddFood = async (newFoodData) => {
    const addedItem = await dbService.addFood(newFoodData);
    if (addedItem) {
      setFoods(prev => [...prev, addedItem]);
    }
  };

  const handleDeleteFood = async (foodId) => {
    const success = await dbService.deleteFood(foodId);
    if (success) {
      setFoods(prev => prev.filter(item => item.id !== foodId));
    }
  };

  const handleNewBooking = async (bookingData) => {
    const savedBooking = await dbService.addBooking(bookingData);
    if (savedBooking) {
      setBookings(prev => [savedBooking, ...prev]);
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    const success = await dbService.updateBookingStatus(id, status);
    if (success) {
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    }
  };

  // Compute total counts
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <div id="root" style={{ transition: 'background-color var(--transition-normal)' }}>
      {/* Navbar Banner */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        onCartOpen={() => setIsCartOpen(true)}
      />

      {/* Main Content Area */}
      <main className="main-content">
        {loading ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            gap: '1rem'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid var(--border-color)',
              borderTopColor: 'var(--accent-primary)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} className="spinner-animation" />
            <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              Vanakkam! Preparing Tamil Nadu Delicacies...
            </p>
            <style>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          <>
            {/* TAB: MENU CATALOG */}
            {activeTab === 'menu' && (
              <div>
                {/* Hero Section */}
                <header className="hero-section">
                  <div className="container">
                    <span className="badge badge-gold" style={{ marginBottom: '1rem' }}>
                      Traditional Taste of Tamil Nadu
                    </span>
                    <h1 className="hero-title">
                      Authentic Southern <span>Flavors</span>
                    </h1>
                    <p className="hero-subtitle">
                      Explore aromatic spices, freshly ground masalas, and heritage recipes from Madurai, Karaikudi (Chettinad), Chennai, and Coimbatore.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                      <a href="#menu-catalog" className="btn btn-primary" style={{ fontWeight: 700 }}>
                        Browse Menu
                      </a>
                      <button onClick={() => setActiveTab('contact')} className="btn btn-secondary">
                        Catering Services
                      </button>
                    </div>
                  </div>
                </header>

                {/* Catalog Container */}
                <div id="menu-catalog" className="container" style={{ marginTop: '2rem' }}>
                  <FoodCatalog
                    foods={foods}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onRemoveFromCart={handleRemoveFromCart}
                  />
                </div>
              </div>
            )}

            {/* TAB: CONTACT SECTION */}
            {activeTab === 'contact' && (
              <ContactSection />
            )}

            {/* TAB: ADMIN PANEL */}
            {activeTab === 'admin' && (
              <AdminPanel
  foods={foods}
  bookings={bookings}
  onAddFood={handleAddFood}
  onDeleteFood={handleDeleteFood}
  onRefreshBookings={loadBookings}
/>
            )}
          </>
        )}
      </main>

      {/* Cart Drawer Panel (Slide-in) */}
      {isCartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h2 className="cart-title">
                <ShoppingBag size={20} color="var(--accent-primary)" />
                <span>Your Cart ({cartCount})</span>
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="modal-close" aria-label="Close cart">
                <X size={20} />
              </button>
            </div>

            <div className="cart-items-container">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-price">₹{item.price * item.quantity}</div>
                      <div className="cart-item-qty">
                        <button
                          onClick={() => handleRemoveFromCart(item.id)}
                          className="cart-qty-btn"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={10} />
                        </button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '14px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="cart-qty-btn"
                          aria-label="Increase quantity"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => handleClearCartItem(item.id)}
                      style={{ color: 'var(--text-muted)', padding: '0.25rem' }}
                      title="Remove item"
                      aria-label="Delete item from cart"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                  gap: '0.5rem'
                }}>
                  <ShoppingBag size={48} style={{ color: 'var(--text-muted)' }} />
                  <h4 style={{ margin: 0 }}>Your Cart is Empty</h4>
                  <p style={{ fontSize: '0.85rem' }}>Add some delicious Tamil Nadu dishes to begin!</p>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-total-row">
                  <span>Subtotal:</span>
                  <span style={{ color: 'var(--accent-primary)' }}>₹{totalPrice}</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsBookingOpen(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.85rem' }}
                >
                  Proceed to Book Table/Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        cart={cart}
        totalPrice={totalPrice}
        onClearCart={handleClearCart}
        onNewBooking={handleNewBooking}
      />

      {/* Footer Branding */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '2rem 0',
        backgroundColor: 'var(--bg-secondary)',
        textAlign: 'center',
        fontSize: '0.875rem',
        color: 'var(--text-secondary)',
        transition: 'background-color var(--transition-normal)'
      }}>
        <div className="container">
          <p>© 2026 Savor Tamil Nadu Restaurant. All Rights Reserved.</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Built with React, Vanilla CSS and Firebase Database integration.
          </p>
        </div>
      </footer>
    </div>
  );
}
