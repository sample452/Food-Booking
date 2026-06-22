import React, { useState } from 'react';
import { Lock, Plus, Trash2, KeyRound, CheckCircle, Database, Settings, ShieldAlert } from 'lucide-react';
import { dbService } from '../firebase';

export default function AdminPanel({
  foods,
  bookings,
  onAddFood,
  onDeleteFood
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('admin_logged_in') === 'true';
  });
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('menu'); // 'menu', 'bookings', 'config'

  // New product form state
  const [newFood, setNewFood] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Breakfast',
    image: '',
    isVeg: true,
    isSpicy: false
  });

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_logged_in', 'true');
    } else {
      alert('Incorrect Password! Hint: admin123');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_logged_in');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert('Image is too large. Please select an image under 1MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewFood(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddFoodSubmit = async (e) => {
    e.preventDefault();
    if (!newFood.name.trim() || !newFood.price || !newFood.description.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    const tags = [];
    if (newFood.isVeg) tags.push('Veg');
    else tags.push('Non-Veg');
    if (newFood.isSpicy) tags.push('Spicy');

    const foodPayload = {
      name: newFood.name,
      price: parseFloat(newFood.price),
      description: newFood.description,
      category: newFood.category,
      image: newFood.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
      tags
    };

    try {
      await onAddFood(foodPayload);
      alert('Food item added successfully!');
      // Reset form
      setNewFood({
        name: '',
        price: '',
        description: '',
        category: 'Breakfast',
        image: '',
        isVeg: true,
        isSpicy: false
      });
      // Reset file input
      const fileInput = document.getElementById('food-img-file');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      console.error(err);
      alert('Failed to add food item.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{
        maxWidth: '400px',
        padding: '6rem 1.5rem',
        textAlign: 'center'
      }}>
        <div className="premium-card" style={{ padding: '2.5rem 2rem' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--accent-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto'
          }}>
            <Lock size={24} />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Admin Access</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Enter credentials to manage products and view bookings.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label" htmlFor="admin-pass">Password</label>
              <input
                type="password"
                id="admin-pass"
                placeholder="Enter password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
              Login to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }
const handleStatusChange = async (bookingId) => {

  try {

    await dbService.updateBookingStatus(
      bookingId,
      'Delivered'
    );

    alert('Status updated');

    window.location.reload();

  } catch (error) {

    console.error(error);

    alert('Failed to update status');

  }

};
  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      {/* Admin Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Admin Portal</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', fontSize: '0.85rem' }}>
            <Database size={14} color={dbService.isFirebaseConnected ? '#10b981' : 'var(--accent-primary)'} />
            <span style={{ color: 'var(--text-secondary)' }}>
              Database: {dbService.isFirebaseConnected ? (
                <strong style={{ color: '#10b981' }}>Firebase Connected (Firestore)</strong>
              ) : (
                <strong style={{ color: 'var(--accent-primary)' }}>Fallback Mode (LocalStorage)</strong>
              )}
            </span>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
          Logout
        </button>
      </div>

      {/* Admin Tabs */}
      <div className="admin-tabs">
        <button
          onClick={() => setActiveTab('menu')}
          className={`admin-tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
        >
          Manage Menu ({foods.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`admin-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
        >
          View Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`admin-tab-btn ${activeTab === 'config' ? 'active' : ''}`}
        >
          Settings & Credentials
        </button>
      </div>

      {/* TAB CONTENT: MANAGE MENU */}
      {activeTab === 'menu' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2.5rem'
        }} className="admin-panel-grid-layout">
          {/* Add Food Form */}
          <div style={{ gridColumn: 'span 1' }}>
            <div className="premium-card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={20} /> Add Food Item
              </h3>
              <form onSubmit={handleAddFoodSubmit}>
                <div className="form-group">
                  <label className="form-label">Dish Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chettinad Pepper Parotta"
                    className="form-input"
                    value={newFood.name}
                    onChange={(e) => setNewFood(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 120"
                    className="form-input"
                    value={newFood.price}
                    onChange={(e) => setNewFood(prev => ({ ...prev, price: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-select"
                    value={newFood.category}
                    onChange={(e) => setNewFood(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags / Diet</label>
                  <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newFood.isVeg}
                        onChange={(e) => setNewFood(prev => ({ ...prev, isVeg: e.target.checked }))}
                      />
                      Vegetarian Dish
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newFood.isSpicy}
                        onChange={(e) => setNewFood(prev => ({ ...prev, isSpicy: e.target.checked }))}
                      />
                      Spicy Food
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Image Upload * (Max 1MB)</label>
                  <input
                    type="file"
                    id="food-img-file"
                    accept="image/*"
                    className="form-input"
                    onChange={handleFileChange}
                  />
                  <div style={{ margin: '0.75rem 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    - OR paste image URL below -
                  </div>
                  <input
                    type="url"
                    placeholder="e.g. https://images.unsplash.com/..."
                    className="form-input"
                    value={newFood.image.startsWith('data:') ? '' : newFood.image}
                    onChange={(e) => setNewFood(prev => ({ ...prev, image: e.target.value }))}
                  />
                  {newFood.image && (
                    <div>
                      <div className="form-label" style={{ marginTop: '0.5rem' }}>Preview:</div>
                      <img src={newFood.image} alt="Preview" className="img-preview" />
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    required
                    placeholder="Provide a detailed description of spices, taste, ingredients, and servings."
                    className="form-textarea"
                    value={newFood.description}
                    onChange={(e) => setNewFood(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                  Add Item to Catalog
                </button>
              </form>
            </div>
          </div>

          {/* Catalog Listing */}
          <div style={{ gridColumn: 'span 1', marginTop: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Current Food Items</h3>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((food) => (
                    <tr key={food.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={food.image}
                            alt={food.name}
                            style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{food.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {food.tags?.join(', ')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-gold">{food.category}</span>
                      </td>
                      <td>
                        <strong>₹{food.price}</strong>
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${food.name}?`)) {
                              onDeleteFood(food.id);
                            }
                          }}
                          className="btn btn-secondary"
                          style={{
                            color: 'var(--accent-secondary)',
                            padding: '0.35rem',
                            borderRadius: '50%',
                            border: '1px solid transparent'
                          }}
                          title="Delete item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Customer Bookings</h3>
          {bookings.length > 0 ? (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date & Customer</th>
                    <th>Contact Details</th>
                    <th>Items Booked</th>
                    <th>Total Bill</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{booking.customerName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(booking.date).toLocaleString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}>
                          📞 <a href={`tel:${booking.customerPhone}`} style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>{booking.customerPhone}</a>
                        </div>
                        <div style={{ fontSize: '0.85rem' }}>
                          ✉️ <a href={`mailto:${booking.customerEmail}`} style={{ color: 'var(--accent-primary)' }}>{booking.customerEmail}</a>
                        </div>
                      </td>
                      <td>
                        <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem', lineHeight: '1.4' }}>
                          {booking.itemsText || booking.items?.map(i => `${i.name} x${i.quantity}`).join(', ')}
                        </div>
                        {booking.specialInstructions && booking.specialInstructions !== 'None' && (
                          <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--accent-secondary)',
                            marginTop: '0.25rem',
                            fontStyle: 'italic'
                          }}>
                            Note: {booking.specialInstructions}
                          </div>
                        )}
                      </td>
                      <td>
                        <strong style={{ fontSize: '1.05rem', color: 'var(--accent-primary)' }}>
                          ₹{booking.totalAmount}
                        </strong>
                      </td>
                      <td>

  <div
    style={{
      display:'flex',
      flexDirection:'column',
      gap:'8px'
    }}
  >

    <span

      className="badge"

      style={{

        backgroundColor:

          booking.status === 'Delivered'

          ? 'rgba(16,185,129,0.15)'

          : 'rgba(217,119,6,0.15)',

        color:

          booking.status === 'Delivered'

          ? '#10b981'

          : '#d97706'

      }}

    >

      {booking.status || 'Pending'}

    </span>

    {booking.status !== 'Delivered' && (

      <button

        onClick={() =>

          handleStatusChange(
            booking.id
          )

        }

        style={{

          border:'none',

          background:'#16a34a',

          color:'#fff',

          padding:'8px 12px',

          borderRadius:'20px',

          cursor:'pointer',

          fontSize:'12px',

          fontWeight:'600'

        }}

      >

        Mark Delivered

      </button>

    )}

  </div>

</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state premium-card">
              <h4>No Bookings Received Yet</h4>
              <p style={{ marginTop: '0.5rem' }}>Customer order records will appear here as soon as orders are submitted.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: CONFIG & SETTINGS */}
      {activeTab === 'config' && (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div className="premium-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <KeyRound size={20} /> Firebase Configuration Guide
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              To sync your products and bookings with a free live **Firebase Firestore** database, create a project on the Firebase console, enable Firestore, and add these variables to your `.env` or `.env.local` file inside the root project directory:
            </p>
            <pre style={{
              fontFamily: 'var(--mono)',
              fontSize: '0.8rem',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-tertiary)',
              padding: '1rem',
              borderRadius: 'var(--radius-sm)',
              overflowX: 'auto',
              border: '1px solid var(--border-color)',
              marginBottom: '1rem'
            }}>
{`VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID`}
            </pre>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Restart your dev server (`npm run dev`) after adding environment variables.
            </div>
          </div>

          <div className="premium-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Settings size={20} /> Email Notification Configuration (EmailJS)
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              To receive actual customer booking notifications to your personal email inbox, sign up for a free account at **EmailJS.com**. Create an email service and templates, and add the following keys to your `.env` file:
            </p>
            <pre style={{
              fontFamily: 'var(--mono)',
              fontSize: '0.8rem',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-tertiary)',
              padding: '1rem',
              borderRadius: 'var(--radius-sm)',
              overflowX: 'auto',
              border: '1px solid var(--border-color)',
              marginBottom: '1.5rem'
            }}>
{`VITE_EMAILJS_SERVICE_ID=YOUR_SERVICE_ID
VITE_EMAILJS_TEMPLATE_ID=YOUR_TEMPLATE_ID
VITE_EMAILJS_PUBLIC_KEY=YOUR_PUBLIC_KEY`}
            </pre>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              fontSize: '0.85rem',
              color: 'var(--text-primary)'
            }}>
              <ShieldAlert size={18} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Free tier support:</strong> Both EmailJS and Firebase are free to start. With EmailJS, you can send up to 200 emails per month directly from client-side code without running a backend server.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
