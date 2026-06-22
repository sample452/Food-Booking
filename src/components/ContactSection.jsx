import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, MessageSquareText } from 'lucide-react';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      alert('Please fill out all fields.');
      return;
    }
    // Simulate contact form submission
    console.log('Contact inquiry received:', formData);
    setSubmitted(true);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="container" style={{ padding: '4rem 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Get In Touch</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Have questions about our traditional Tamil Nadu menu, outdoor catering, or custom party orders? Leave us a message or call directly!
        </p>
      </div>

      <div className="contact-section-grid">
        {/* Contact Info Cards */}
        <div className="premium-card contact-info-card">
          <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Restaurant Details</h3>
          
          <div className="contact-item">
            <div className="contact-item-icon">
              <Phone size={20} />
            </div>
            <div className="contact-item-content">
              <h4>Phone Number</h4>
              <p>
                <a href="tel:+914522345678" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                  +91 452 234 5678
                </a>
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mobile: +91 98765 43210</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-item-icon">
              <Mail size={20} />
            </div>
            <div className="contact-item-content">
              <h4>Email Address</h4>
              <p>
                <a href="mailto:orders@savortamilnadu.com" style={{ color: 'var(--accent-primary)' }}>
                  orders@savortamilnadu.com
                </a>
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Support: support@savortamilnadu.com</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-item-icon">
              <MapPin size={20} />
            </div>
            <div className="contact-item-content">
              <h4>Our Location</h4>
              <p>Savor Tamil Nadu Restaurant</p>
              <p>12, East Veli Street, Madurai,</p>
              <p>Tamil Nadu - 625001, India</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-item-icon">
              <Clock size={20} />
            </div>
            <div className="contact-item-content">
              <h4>Business Hours</h4>
              <p>Monday - Sunday: 7:00 AM - 11:00 PM</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 500 }}>
                * Serving traditional breakfast, lunch, and dinner.
              </p>
            </div>
          </div>
        </div>

        {/* Message Form */}
        <div className="premium-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquareText size={22} color="var(--accent-primary)" /> Send Us a Message
          </h3>

          {submitted ? (
            <div style={{
              textAlign: 'center',
              padding: '2rem 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Send size={24} />
              </div>
              <h4 style={{ fontSize: '1.2rem', margin: 0 }}>Message Sent!</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Thank you for reaching out. We will get back to you within 24 hours.
              </p>
              <button 
                onClick={() => setSubmitted(false)} 
                className="btn btn-secondary" 
                style={{ marginTop: '0.5rem', padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">Your Name</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  required
                  placeholder="e.g. Anjali Devi"
                  className="form-input"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">Email Address</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  required
                  placeholder="e.g. anjali@gmail.com"
                  className="form-input"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="contact-msg">Message</label>
                <textarea
                  id="contact-msg"
                  name="message"
                  required
                  placeholder="Tell us about catering services or feed back on dishes..."
                  className="form-textarea"
                  value={formData.message}
                  onChange={handleInputChange}
                  style={{ minHeight: '120px' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
