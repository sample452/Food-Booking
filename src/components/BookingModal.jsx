import React, { useState, useEffect } from 'react';
import { X, Send, MailCheck, Loader2 } from 'lucide-react';
import emailjs from '@emailjs/browser';

export default function BookingModal({
  isOpen,
  onClose,
  cart,
  totalPrice,
  onClearCart,
  onNewBooking
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    instructions: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [simulatedEmail, setSimulatedEmail] = useState(null);

  // Reset state on open/close
  useEffect(() => {
    if (!isOpen) {
      setFormData({ name: '', phone: '', email: '', instructions: '' });
      setBookingSuccess(false);
      setSimulatedEmail(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!formData.name.trim()) return alert('Please enter your name.');
    if (!/^\d{10}$/.test(formData.phone)) return alert('Please enter a valid 10-digit mobile number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return alert('Please enter a valid email address.');

    setLoading(true);

    const itemsSummary = cart.map(item => `${item.name} x${item.quantity} (₹${item.price * item.quantity})`).join('\n');
    const orderDetails = {
      customerName: formData.name,
      customerPhone: formData.phone,
      customerEmail: formData.email,
      specialInstructions: formData.instructions || 'None',
      items: cart,
      totalAmount: totalPrice,
      itemsText: itemsSummary,
      date: new Date().toLocaleString()
    };

    try {
      // 1. Save booking to database (Firebase/LocalStorage)
      await onNewBooking(orderDetails);

      // 2. Email Service Config (EmailJS - Free service)
      const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

      const emailParams = {
        to_name: 'Restaurant Owner',
        from_name: formData.name,
        customer_phone: formData.phone,
        customer_email: formData.email,
        order_details: itemsSummary,
        total_price: `₹${totalPrice}`,
        special_instructions: formData.instructions || 'None',
        reply_to: formData.email
      };

      const hasEmailConfig = serviceId && templateId && publicKey && 
                            serviceId !== '' && !serviceId.startsWith('YOUR_');

      if (hasEmailConfig) {
        // Send actual email using EmailJS free plan
        await emailjs.send(serviceId, templateId, emailParams, publicKey);
        console.log('Real email notification sent via EmailJS.');
      } else {
        // Fallback simulation
        console.log('EmailJS keys not configured. Simulating email notification...');
        setSimulatedEmail({
          recipient: 'owner@savortamilnadu.com (Owner)',
          subject: `New Food Booking Alert from ${formData.name}`,
          body: `
Dear Restaurant Owner,

You have received a new food booking!

Customer Details:
- Name: ${formData.name}
- Phone: ${formData.phone}
- Email: ${formData.email}

Ordered Items:
${itemsSummary}

Total Bill: ₹${totalPrice}
Special Instructions: ${formData.instructions || 'None'}
Date: ${new Date().toLocaleString()}

(To receive this email directly to your inbox for FREE, set your EmailJS API keys in your .env file or the Admin Panel settings.)
          `
        });
      }

      setBookingSuccess(true);
      onClearCart();
    } catch (err) {
      console.error('Error completing checkout:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Confirm Your Booking</h2>
          <button onClick={onClose} className="modal-close" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {bookingSuccess ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}>
                <MailCheck size={36} />
              </div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Booking Placed Successfully!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Your order is confirmed. A notification message was sent to the kitchen/owner.
              </p>

              {/* Show Mockup Email Notification */}
              {simulatedEmail && (
                <div style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  textAlign: 'left',
                  marginBottom: '1.5rem',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    [Simulated Email Notification sent to Owner]
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <strong>To:</strong> {simulatedEmail.recipient}
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    <strong>Subject:</strong> {simulatedEmail.subject}
                  </div>
                  <pre style={{
                    fontFamily: 'var(--mono)',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-wrap',
                    backgroundColor: 'var(--bg-tertiary)',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    overflowX: 'auto',
                    lineHeight: '1.4'
                  }}>
                    {simulatedEmail.body}
                  </pre>
                </div>
              )}

              <button onClick={onClose} className="btn btn-primary" style={{ width: '100%' }}>
                Awesome, Thank You!
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Cart Summary */}
              <div style={{
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '1.5rem',
                border: '1px solid var(--border-color)'
              }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  Order Summary
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '150px', overflowY: 'auto' }}>
                  {cart.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        {item.name} <span style={{ color: 'var(--text-muted)' }}>x{item.quantity}</span>
                      </span>
                      <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div style={{
                  borderTop: '1px solid var(--border-color)',
                  marginTop: '0.75rem',
                  paddingTop: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  fontSize: '1rem'
                }}>
                  <span>Total Amount</span>
                  <span style={{ color: 'var(--accent-primary)' }}>₹{totalPrice}</span>
                </div>
              </div>

              {/* Input Fields */}
              <div className="form-group">
                <label className="form-label" htmlFor="cust-name">Full Name</label>
                <input
                  type="text"
                  id="cust-name"
                  name="name"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  className="form-input"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cust-phone">Mobile Number</label>
                <input
                  type="tel"
                  id="cust-phone"
                  name="phone"
                  required
                  pattern="[0-9]{10}"
                  placeholder="e.g. 9876543210"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                <span className="form-help">Enter a 10-digit mobile number for contact</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cust-email">Email Address</label>
                <input
                  type="email"
                  id="cust-email"
                  name="email"
                  required
                  placeholder="e.g. ramesh@gmail.com"
                  className="form-input"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                <span className="form-help">We'll send order receipts to this address</span>
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label" htmlFor="cust-instructions">Special Instructions (Optional)</label>
                <textarea
                  id="cust-instructions"
                  name="instructions"
                  placeholder="e.g. Make it spicy, no onions, etc."
                  className="form-textarea"
                  value={formData.instructions}
                  onChange={handleInputChange}
                />
              </div>

              {/* Submit Buttons */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  alignItems: 'center'
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} /> Processing...
                  </>
                ) : (
                  <>
                    <Send size={18} /> Place Booking & Notify Owner
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
