// OrderPages.js
// OrderPages.js
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../utils/api';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';

// ---------------- Order Success Page ----------------
export function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.getById(id)
      .then(res => setOrder(res.data))
      .catch(console.error);
  }, [id]);

  if (!order) return <div className="loading-spinner">⚡ Loading...</div>;

  return (
    <div className="container" style={{ padding: '60px 16px', textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(16,185,129,0.2)', border: '3px solid #10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
        <CheckCircle size={50} color="#10B981" />
      </div>
      <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#10B981', fontSize: 28, marginBottom: 8 }}>Order Placed!</h1>
      <p style={{ color: '#94A3B8', marginBottom: 24 }}>Thank you for your purchase. Your order is being processed.</p>

      <div style={{ background: '#111827', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 12, padding: 24, marginBottom: 24, textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ color: '#64748B' }}>Order ID</span>
          <span style={{ color: '#00D4FF', fontWeight: 700, fontFamily: 'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ color: '#64748B' }}>Payment</span>
          <span style={{ color: order.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B' }}>
            {order.paymentMethod} — {order.paymentStatus}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <span style={{ color: '#64748B' }}>Total Amount</span>
          <span style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace" }}>
            ₹{order.totalAmount?.toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#64748B' }}>Estimated Delivery</span>
          <span style={{ color: '#fff' }}>
            {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to={`/orders/${id}`} className="btn btn-primary"><Package size={16} /> Track Order</Link>
        <Link to="/products" className="btn btn-outline">Continue Shopping <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}

// ---------------- Orders Page ----------------
export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColors = {
    Processing: '#F59E0B',
    Confirmed: '#00D4FF',
    Shipped: '#8B5CF6',
    'Out for Delivery': '#FF6B35',
    Delivered: '#10B981',
    Cancelled: '#EF4444'
  };

  if (loading) return <div className="loading-spinner">⚡ Loading orders...</div>;

  return (
    <div className="container" style={{ padding: '30px 16px' }}>
      <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 24 }}>📦 My Orders</h1>
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748B' }}>
          <Package size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
          <h3>No orders yet</h3>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: 16 }}>Shop Now</Link>
        </div>
      ) : (
        orders.map(order => (
          <Link key={order._id} to={`/orders/${order._id}`} style={styles.orderCard}>
            <div style={styles.orderTop}>
              <div>
                <span style={{ color: '#64748B', fontSize: 12 }}>ORDER ID</span>
                <div style={{ color: '#00D4FF', fontWeight: 700, fontFamily: 'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ color: '#64748B', fontSize: 12 }}>DATE</span>
                <div style={{ color: '#CBD5E1', fontSize: 14 }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ color: '#64748B', fontSize: 12 }}>TOTAL</span>
                <div style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace" }}>₹{order.totalAmount?.toLocaleString('en-IN')}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ color: '#64748B', fontSize: 12 }}>PAYMENT</span>
                <div style={{ color: order.paymentMethod === 'COD' ? '#F59E0B' : '#10B981', fontSize: 13 }}>{order.paymentMethod}</div>
              </div>
              <span style={{ ...styles.statusBadge, background: `${statusColors[order.orderStatus]}20`, color: statusColors[order.orderStatus], border: `1px solid ${statusColors[order.orderStatus]}` }}>
                {order.orderStatus}
              </span>
            </div>
            <div style={styles.orderItems}>
              {order.items?.slice(0, 3).map((item, i) => (
                <div key={i} style={styles.orderItem}>
                  <img src={item.image} alt={item.name} style={styles.orderItemImg} onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=50'} />
                  <span style={{ fontSize: 13, color: '#94A3B8' }}>{item.name} × {item.quantity}</span>
                </div>
              ))}
              {order.items?.length > 3 && <span style={{ color: '#64748B', fontSize: 12 }}>+{order.items.length - 3} more items</span>}
            </div>
          </Link>
        ))
      )}
    </div>
  );
}




const styles = {
  orderCard: { display: 'block', background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 20, marginBottom: 12, textDecoration: 'none', color: 'inherit', transition: 'border-color 0.2s' },
  orderTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 },
  statusBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 },
  orderItems: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  orderItem: { display: 'flex', alignItems: 'center', gap: 8 },
  orderItemImg: { width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: '#1A2235' }
};



export default OrderSuccessPage;
