import React, { useState } from 'react';
import { Search, Plus, Minus, Check, Leaf, Flame } from 'lucide-react';

export default function FoodCatalog({ foods, cart, onAddToCart, onRemoveFromCart }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Categories extraction
  const categories = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Desserts', 'Beverages'];

  // Filter foods by category and search term
  const filteredFoods = foods.filter((food) => {
    const matchesCategory = selectedCategory === 'All' || food.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          food.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCartQuantity = (foodId) => {
    const item = cart.find(i => i.id === foodId);
    return item ? item.quantity : 0;
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      {/* Search & Filter Section */}
      <div className="catalog-controls">
        {/* Category Filter Tabs */}
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="search-bar">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search traditional foods..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Food Grid List */}
      {filteredFoods.length > 0 ? (
        <div className="food-grid">
          {filteredFoods.map((food) => {
            const quantity = getCartQuantity(food.id);
            const isVeg = food.tags?.includes('Veg');
            const isSpicy = food.tags?.includes('Spicy');

            return (
              <div key={food.id} className="premium-card" style={{ display: 'flex', flexDirection: 'column' }}>
                {/* Image & Badges */}
                <div className="food-card-img-wrapper">
                  <img
                    src={food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'}
                    alt={food.name}
                    className="food-card-img"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="food-card-category">
                    <span className="badge badge-gold">{food.category}</span>
                  </div>
                  
                  {/* Veg / Non-Veg Indicator */}
                  <div style={{
                    position: 'absolute',
                    bottom: '0.75rem',
                    left: '0.75rem',
                    zIndex: 5,
                    display: 'flex',
                    gap: '0.35rem'
                  }}>
                    {isVeg ? (
                      <span className="badge" style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.9)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        textTransform: 'none',
                        padding: '0.2rem 0.5rem'
                      }}>
                        <Leaf size={10} fill="#fff" /> Veg
                      </span>
                    ) : (
                      <span className="badge" style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        textTransform: 'none',
                        padding: '0.2rem 0.5rem'
                      }}>
                        <Flame size={10} fill="#fff" /> Non-Veg
                      </span>
                    )}

                    {isSpicy && (
                      <span className="badge" style={{
                        backgroundColor: 'rgba(245, 158, 11, 0.9)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        textTransform: 'none',
                        padding: '0.2rem 0.5rem'
                      }}>
                        🌶️ Spicy
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="food-card-content">
                  <h3 className="food-card-title">{food.name}</h3>
                  <p className="food-card-desc">{food.description}</p>
                  
                  <div className="food-card-footer">
                    <span className="food-card-price">₹{food.price}</span>
                    
                    {/* Add to Cart Actions */}
                    {quantity > 0 ? (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        backgroundColor: 'var(--bg-tertiary)',
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--border-color)'
                      }}>
                        <button
                          onClick={() => onRemoveFromCart(food.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--border-color)',
                            color: 'var(--text-primary)',
                            fontSize: '1rem',
                            fontWeight: 'bold'
                          }}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', minWidth: '16px', textAlign: 'center' }}>
                          {quantity}
                        </span>
                        <button
                          onClick={() => onAddToCart(food)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--accent-primary)',
                            color: '#000000',
                            fontSize: '1rem',
                            fontWeight: 'bold'
                          }}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => onAddToCart(food)}
                        className="btn btn-primary"
                        style={{
                          padding: '0.5rem 1.25rem',
                          fontSize: '0.85rem',
                          borderRadius: 'var(--radius-full)'
                        }}
                      >
                        <Plus size={14} /> Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state premium-card">
          <h3>No Food Items Found</h3>
          <p style={{ marginTop: '0.5rem' }}>We couldn't find any dishes matching your filters or search keywords.</p>
        </div>
      )}
    </div>
  );
}
