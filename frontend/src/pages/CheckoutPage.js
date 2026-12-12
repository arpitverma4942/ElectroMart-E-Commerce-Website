import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart, useAuth } from '../context/AppContext';
import { orderAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { CreditCard, Truck, Lock, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [processing, setProcessing] = useState(false);

  const shipping = cartTotal > 999 ? 0 : 99;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax;

  const [address, setAddress] = useState({ name: user?.name || '', street: '', city: '', state: '', pincode: '', phone: '' });
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });

  const handleAddrSubmit = (e) => {
    e.preventDefault();
    if (!address.street || !address.city || !address.pincode || !address.phone) {
      toast.error('Please fill all address fields'); return;
    }
    setStep(2);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (paymentMethod === 'CARD') {
      if (!card.number || !card.expiry || !card.cvv || !card.name) {
        toast.error('Please fill all card details'); return;
      }
    }
    setProcessing(true);

    if (paymentMethod === 'CARD') {
      await new Promise(r => setTimeout(r, 2000));
    }

    try {
      setLoading(true);
      const orderData = {
        items: cart.map(item => ({ product: item._id, name: item.name, image: item.images?.[0], price: item.price, quantity: item.quantity })),
        shippingAddress: address,
        paymentMethod,
        paymentInfo: paymentMethod === 'CARD' ? { cardLast4: card.number.slice(-4), transactionId: 'TXN' + Date.now() } : {},
        subtotal: cartTotal,
        shippingCharge: shipping,
        tax,
        totalAmount: total
      };
      const res = await orderAPI.create(orderData);
      clearCart();
      toast.success('🎉 Order placed successfully!');
      navigate(`/order-success/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    navigate('/cart'); return null;
  }

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <style>{`
        .checkout-grid { display: flex; gap: 24px; align-items: flex-start; }
        .checkout-pay-options { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
        .checkout-summary { width: 320px; background: #111827; border: 1px solid rgba(0,212,255,0.2); border-radius: 12px; padding: 20px; flex-shrink: 0; }
        .checkout-form-row { display: flex; gap: 12px; flex-wrap: wrap; }
        @media (max-width: 768px) {
          .checkout-grid { flex-direction: column !important; }
          .checkout-summary { width: 100% !important; box-sizing: border-box; }
          .checkout-pay-options { grid-template-columns: 1fr !important; }
          .checkout-steps { gap: 16px !important; }
        }
        @media (max-width: 480px) {
          .checkout-form-row { flex-direction: column !important; gap: 0 !important; }
        }
      `}</style>

      <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 24, fontSize: 'clamp(1.3rem, 4vw, 1.8rem)' }}>Checkout</h1>

      {/* Steps */}
      <div className="checkout-steps" style={{ display: 'flex', gap: 40, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        {['Shipping Address', 'Payment'].map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, background: step > i + 1 ? '#10B981' : step === i + 1 ? '#00D4FF' : '#374151', color: step >= i + 1 ? '#000' : '#fff' }}>
              {step > i + 1 ? <CheckCircle size={16} /> : i + 1}
            </div>
            <span style={{ color: step === i + 1 ? '#00D4FF' : '#64748B', fontSize: 14, fontWeight: 600 }}>{s}</span>
          </div>
        ))}
      </div>

      <div className="checkout-grid">
        {/* Left */}
        <div style={{ flex: 1, width: '100%', minWidth: 0 }}>
          {/* Step 1: Address */}
          {step === 1 && (
            <form onSubmit={handleAddrSubmit} style={styles.card}>
              <h3 style={styles.cardTitle}><Truck size={20} color="#00D4FF" /> Shipping Address</h3>
              <div className="checkout-form-row">
                <div className="form-group" style={{ flex: 1, minWidth: 200 }}><label>Full Name</label><input value={address.name} onChange={e => setAddress(a => ({ ...a, name: e.target.value }))} placeholder="Your full name" /></div>
                <div className="form-group" style={{ flex: 1, minWidth: 200 }}><label>Phone</label><input value={address.phone} onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))} placeholder="10-digit phone" /></div>
              </div>
              <div className="form-group"><label>Street Address</label><input value={address.street} onChange={e => setAddress(a => ({ ...a, street: e.target.value }))} placeholder="House no., Street, Area" /></div>
              <div className="checkout-form-row">
                <div className="form-group" style={{ flex: 1, minWidth: 140 }}><label>City</label><input value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} placeholder="City" /></div>
                <div className="form-group" style={{ flex: 1, minWidth: 140 }}><label>State</label><input value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))} placeholder="State" /></div>
                <div className="form-group" style={{ flex: '0 0 120px' }}><label>Pincode</label><input value={address.pincode} onChange={e => setAddress(a => ({ ...a, pincode: e.target.value }))} placeholder="6-digit" /></div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
                Continue to Payment →
              </button>
            </form>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <form onSubmit={handlePayment} style={styles.card}>
              <h3 style={styles.cardTitle}><CreditCard size={20} color="#00D4FF" /> Payment Method</h3>

              {/* Payment Options */}
              <div className="checkout-pay-options">
                <label style={{ ...styles.payOption, border: paymentMethod === 'COD' ? '2px solid #00D4FF' : '2px solid rgba(0,212,255,0.2)' }}>
                  <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} style={{ accentColor: '#00D4FF' }} />
                  <div style={{ fontSize: 24, flexShrink: 0 }}>💵</div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>Cash on Delivery</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>Pay when you receive</div>
                  </div>
                </label>
                <label style={{ ...styles.payOption, border: paymentMethod === 'CARD' ? '2px solid #00D4FF' : '2px solid rgba(0,212,255,0.2)' }}>
                  <input type="radio" name="payment" value="CARD" checked={paymentMethod === 'CARD'} onChange={() => setPaymentMethod('CARD')} style={{ accentColor: '#00D4FF' }} />
                  <div style={{ fontSize: 24, flexShrink: 0 }}>💳</div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>Credit / Debit Card</div>
                    <div style={{ fontSize: 12, color: '#64748B' }}>Visa, Mastercard, RuPay</div>
                  </div>
                </label>
              </div>

              {/* Card Form */}
              {paymentMethod === 'CARD' && (
                <div style={styles.cardForm}>
                  <div style={styles.mockBadge}><Lock size={12} /> Secure Mock Payment Gateway</div>
                  <div className="form-group">
                    <label>Card Number</label>
                    <input value={card.number} onChange={e => setCard(c => ({ ...c, number: e.target.value.replace(/\D/g, '').slice(0, 16) }))}
                      placeholder="1234 5678 9012 3456" maxLength={16} />
                  </div>
                  <div className="form-group">
                    <label>Name on Card</label>
                    <input value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} placeholder="Your name" />
                  </div>
                  <div className="checkout-form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Expiry (MM/YY)</label>
                      <input value={card.expiry} onChange={e => setCard(c => ({ ...c, expiry: e.target.value }))} placeholder="12/26" maxLength={5} />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>CVV</label>
                      <input value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) }))} placeholder="123" maxLength={3} type="password" />
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: 14 }} disabled={processing}>
                  {processing ? '⚡ Processing...' : `Place Order ₹${total.toLocaleString('en-IN')}`}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Order Summary */}
        <div className="checkout-summary">
          <h3 style={styles.cardTitle}>Order Summary</h3>
          {cart.map(item => (
            <div key={item._id} style={styles.summaryItem}>
              <img src={item.images?.[0] || ''} alt={item.name} style={styles.summaryImg}
                onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=50'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: '#CBD5E1', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>Qty: {item.quantity}</div>
              </div>
              <div style={{ color: '#FFD700', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
            </div>
          ))}
          <hr style={{ border: '1px solid rgba(255,255,255,0.1)', margin: '12px 0' }} />
          {[['Subtotal', `₹${cartTotal.toLocaleString('en-IN')}`], ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`], ['GST (18%)', `₹${tax.toLocaleString('en-IN')}`]].map(([k, v]) => (
            <div key={k} style={styles.summaryRow}><span>{k}</span><span style={{ color: v === 'FREE' ? '#10B981' : '#fff' }}>{v}</span></div>
          ))}
          <hr style={{ border: '1px solid rgba(255,255,255,0.1)', margin: '8px 0' }} />
          <div style={{ ...styles.summaryRow, color: '#FFD700', fontSize: 18, fontFamily: "'Orbitron', monospace" }}>
            <strong>Total</strong><strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 12, padding: 20, marginBottom: 16 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 10, fontFamily: "'Orbitron', monospace", fontSize: 15, color: '#fff', marginBottom: 20 },
  payOption: { display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, cursor: 'pointer', background: 'rgba(0,212,255,0.05)', transition: 'all 0.2s' },
  cardForm: { background: '#1A2235', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 10, padding: 16, marginBottom: 16 },
  mockBadge: { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(16,185,129,0.2)', border: '1px solid #10B981', borderRadius: 20, padding: '3px 10px', fontSize: 11, color: '#10B981', marginBottom: 14 },
  summaryItem: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  summaryImg: { width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: '#1A2235', flexShrink: 0 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, color: '#94A3B8' }
};
