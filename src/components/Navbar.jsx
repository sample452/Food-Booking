import React from 'react';
import { Sun, Moon, ShoppingCart, ShieldAlert, UtensilsCrossed, PhoneCall } from 'lucide-react';

export default function Navbar({
  theme,
  toggleTheme,
  activeTab,
  setActiveTab,
  cartCount,
  onCartOpen
}) {
  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      width: '100%',
      padding: '1rem 0',
      transition: 'background-color var(--transition-normal)',
      borderBottom: '1px solid var(--border-color)'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('menu')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            cursor: 'pointer'
          }}
        >
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            color: '#1f2937',
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px var(--glow-color)'
          }}>
            <UtensilsCrossed size={22} style={{ color: theme === 'dark' ? '#000000' : '#ffffff' }} />
          </div>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.4rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            Savor Tamil Nadu
          </span>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={() => setActiveTab('menu')}
            style={{
              fontSize: '0.95rem',
              fontWeight: activeTab === 'menu' ? '700' : '500',
              color: activeTab === 'menu' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'menu' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              padding: '0.25rem 0',
              transition: 'all var(--transition-fast)'
            }}
          >
            Our Menu
          </button>
          
          <button 
            onClick={() => setActiveTab('contact')}
            style={{
              fontSize: '0.95rem',
              fontWeight: activeTab === 'contact' ? '700' : '500',
              color: activeTab === 'contact' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'contact' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              padding: '0.25rem 0',
              transition: 'all var(--transition-fast)'
            }}
          >
            Contact Us
          </button>

          <button 
            onClick={() => setActiveTab('admin')}
            style={{
              fontSize: '0.95rem',
              fontWeight: activeTab === 'admin' ? '700' : '500',
              color: activeTab === 'admin' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'admin' ? '2px solid var(--accent-primary)' : '2px solid transparent',
              padding: '0.25rem 0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              transition: 'all var(--transition-fast)'
            }}
          >
            Admin Panel
          </button>
        </div>

        {/* Action Controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          {/* Theme Toggler */}
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Theme Toggle"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* Cart Icon */}
          <button
            onClick={onCartOpen}
            className="btn btn-secondary"
            style={{
              position: 'relative',
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-full)',
              borderColor: 'var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            title="Open Cart"
          >
            <ShoppingCart size={18} />
            <span style={{ fontWeight: 600 }}>Cart</span>
            {cartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'var(--accent-secondary)',
                color: '#ffffff',
                fontSize: '0.75rem',
                fontWeight: '700',
                height: '20px',
                minWidth: '20px',
                padding: '0 4px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                animation: 'slideUp 0.15s ease-out'
              }}>
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
