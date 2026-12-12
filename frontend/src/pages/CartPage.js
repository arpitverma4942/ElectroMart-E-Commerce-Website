import { Link } from 'react-router-dom';
import { useCart } from '../context/AppContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const shipping = cartTotal > 999 ? 0 : 99;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax;

  if (cart.length === 0) return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <ShoppingBag size={60} color="#374151" style={{ marginBottom: 16 }} />
      <h2 style={{ fontFamily: "'Orbitron', monospace", color: '#94A3B8', marginBottom: 8 }}>Cart is empty</h2>
      <Link to="/products" className="btn btn-primary" style={{ marginTop: 12 }}>Start Shopping →</Link>
    </div>
  );

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <style>{`
        .cart-layout { display: flex; gap: 20px; align-items: flex-start; }
        .cart-summary-box { width: 300px; flex-shrink: 0; position: sticky; top: 140px; }
        .cart-item-row { display: flex; gap: 14px; align-items: center; background: #111827; border: 1px solid rgba(0,212,255,0.12); border-radius: 12px; padding: 14px; margin-bottom: 10px; }
        @media (max-width: 768px) {
          .cart-layout { flex-direction: column !important; }
          .cart-summary-box { width: 100% !important; position: static !important; }
        }
        @media (max-width: 480px) {
          .cart-item-row { flex-wrap: wrap !important; }
        }
      `}</style>

      <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 20, fontSize: 'clamp(1.2rem, 4vw, 1.6rem)' }}>
        🛒 Cart ({cart.length} items)
      </h1>

      <div className="cart-layout">
        <div style={{ flex: 1 }}>
          {cart.map(item => (
            <div key={item._id} className="cart-item-row">
              <img src={item.images?.[0] || ''} alt={item.name} style={{ width: 80, height: 80, borderRadius: 10, objectFit: 'cover', background: '#1A2235', flexShrink: 0 }}
                onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: '#00D4FF', fontSize: 11, fontWeight: 700 }}>{item.brand}</div>
                <div style={{ color: '#F1F5F9', fontWeight: 600, fontSize: 14, marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                <div style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace", fontSize: 15 }}>₹{item.price?.toLocaleString('en-IN')}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, overflow: 'hidden' }}>
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} style={{ background: 'none', border: 'none', color: '#00D4FF', padding: '7px 10px', cursor: 'pointer' }}><Minus size={13} /></button>
                  <span style={{ padding: '0 12px', fontWeight: 700, color: '#fff', fontSize: 15 }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} style={{ background: 'none', border: 'none', color: '#00D4FF', padding: '7px 10px', cursor: 'pointer' }}><Plus size={13} /></button>
                </div>
                <div style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace", fontSize: 13 }}>₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</div>
                <button onClick={() => removeFromCart(item._id)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 4 }}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary-box">
          <div style={{ background: '#111827', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', fontSize: 15, marginBottom: 18 }}>Order Summary</h3>
            {[['Subtotal', `₹${cartTotal.toLocaleString('en-IN')}`], ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`], ['GST (18%)', `₹${tax.toLocaleString('en-IN')}`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontSize: 13, color: '#94A3B8' }}>
                <span>{k}</span><span style={{ color: v === 'FREE' ? '#10B981' : '#fff' }}>{v}</span>
              </div>
            ))}
            {shipping > 0 && (
              <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, padding: '8px 10px', fontSize: 12, color: '#10B981', margin: '8px 0' }}>
                Add ₹{(999 - cartTotal).toLocaleString('en-IN')} more for FREE shipping!
              </div>
            )}
            <hr style={{ border: '1px solid rgba(255,255,255,0.08)', margin: '10px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, color: '#FFD700', fontFamily: "'Orbitron', monospace", fontWeight: 700, marginBottom: 16 }}>
              <span>Total</span><span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', display: 'flex' }}>
              Checkout <ArrowRight size={17} />
            </Link>
            <Link to="/products" style={{ display: 'block', textAlign: 'center', color: '#00D4FF', fontSize: 13, marginTop: 12 }}>Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
