import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { orderAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { Package, Truck, CheckCircle, Clock, XCircle, Home, MapPin } from 'lucide-react';

const STATUS_STEPS = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const STATUS_ICONS = { Processing: Clock, Confirmed: CheckCircle, Shipped: Truck, 'Out for Delivery': Truck, Delivered: Home, Cancelled: XCircle };
const STATUS_COLORS = { Processing: '#F59E0B', Confirmed: '#00D4FF', Shipped: '#8B5CF6', 'Out for Delivery': '#FF6B35', Delivered: '#10B981', Cancelled: '#EF4444' };

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getById(id).then(res => setOrder(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      const res = await orderAPI.cancel(id);
      setOrder(res.data);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    }
  };

  if (loading) return <div className="loading-spinner">⚡ Loading...</div>;
  if (!order) return <div style={{ textAlign: 'center', padding: 60, color: '#EF4444' }}>Order not found</div>;

  const currentStep = order.orderStatus === 'Cancelled' ? -1 : STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <style>{`
        .order-detail-grid { display: flex; gap: 20px; align-items: flex-start; }
        .order-detail-right { width: 320px; flex-shrink: 0; }
        .tracker-scroll { display: flex; gap: 16px; overflow-x: auto; padding-bottom: 12px; scrollbar-width: none; }
        .tracker-scroll::-webkit-scrollbar { display: none; }
        @media (max-width: 768px) {
          .order-detail-grid { flex-direction: column !important; }
          .order-detail-right { width: 100% !important; }
          .order-detail-header { flex-direction: column !important; align-items: flex-start !important; gap: 12px !important; }
        }
      `}</style>

      {/* Header */}
      <div className="order-detail-header" style={styles.header}>
        <div>
          <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 4, fontSize: 'clamp(1.3rem, 4vw, 1.8rem)' }}>Order Details</h1>
          <span style={{ color: '#64748B', fontSize: 13 }}>#{order._id?.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ ...styles.statusBadge, background: `${STATUS_COLORS[order.orderStatus]}20`, color: STATUS_COLORS[order.orderStatus], border: `1px solid ${STATUS_COLORS[order.orderStatus]}` }}>
            {order.orderStatus}
          </span>
          {['Processing', 'Confirmed'].includes(order.orderStatus) && (
            <button onClick={handleCancel} className="btn btn-danger" style={{ fontSize: 13, padding: '8px 16px' }}>Cancel Order</button>
          )}
        </div>
      </div>

      <div className="order-detail-grid">
        {/* Left */}
        <div style={{ flex: 1, width: '100%', minWidth: 0 }}>
          {/* Order Tracking */}
          {order.orderStatus !== 'Cancelled' && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}><Truck size={18} color="#00D4FF" /> Order Tracking</h3>
              <div className="tracker-scroll">
                {STATUS_STEPS.map((status, i) => {
                  const Icon = STATUS_ICONS[status];
                  const done = i <= currentStep;
                  return (
                    <div key={status} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 100, flexShrink: 0 }}>
                      <div style={{ ...styles.trackCircle, background: done ? STATUS_COLORS[order.orderStatus] : '#1A2235', border: `2px solid ${done ? STATUS_COLORS[order.orderStatus] : '#374151'}` }}>
                        <Icon size={16} color={done ? '#000' : '#374151'} />
                      </div>
                      <div style={{ fontWeight: 700, color: done ? '#fff' : '#64748B', fontSize: 12, marginTop: 8, textAlign: 'center' }}>{status}</div>
                      {order.statusHistory?.find(h => h.status === status) && (
                        <div style={{ color: '#64748B', fontSize: 10, marginTop: 2, textAlign: 'center' }}>
                          {new Date(order.statusHistory.find(h => h.status === status).timestamp).toLocaleDateString('en-IN')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={styles.estimatedDelivery}>
                <span style={{ color: '#64748B', fontSize: 13 }}>Estimated Delivery:</span>
                <strong style={{ color: '#00D4FF', fontSize: 13 }}>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</strong>
              </div>
            </div>
          )}

          {/* Items */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><Package size={18} color="#00D4FF" /> Order Items</h3>
            {order.items?.map((item, i) => (
              <div key={i} style={styles.item}>
                <img src={item.image} alt={item.name} style={styles.itemImg} onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=60'} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: '#F1F5F9', fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                  <div style={{ color: '#64748B', fontSize: 12 }}>Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</div>
                </div>
                <strong style={{ color: '#FFD700', fontFamily: "'Orbitron', monospace", fontSize: 14, flexShrink: 0 }}>₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="order-detail-right">
          {/* Payment Info */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>💳 Payment Details</h3>
            <div style={styles.infoRow}><span>Method</span><strong style={{ color: '#fff' }}>{order.paymentMethod}</strong></div>
            <div style={styles.infoRow}><span>Status</span>
              <span style={{ color: order.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B', fontWeight: 700 }}>{order.paymentStatus}</span>
            </div>
            {order.paymentInfo?.cardLast4 && <div style={styles.infoRow}><span>Card</span><span>**** {order.paymentInfo.cardLast4}</span></div>}
            {order.paymentInfo?.transactionId && <div style={styles.infoRow}><span>Txn ID</span><span style={{ fontSize: 11, fontFamily: 'monospace' }}>{order.paymentInfo.transactionId}</span></div>}
            <hr style={{ border: '1px solid rgba(255,255,255,0.08)', margin: '12px 0' }} />
            <div style={styles.infoRow}><span>Subtotal</span><span>₹{order.subtotal?.toLocaleString('en-IN')}</span></div>
            <div style={styles.infoRow}><span>Shipping</span><span style={{ color: order.shippingCharge === 0 ? '#10B981' : '#fff' }}>{order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}</span></div>
            <div style={styles.infoRow}><span>Tax (GST 18%)</span><span>₹{order.tax?.toLocaleString('en-IN')}</span></div>
            <hr style={{ border: '1px solid rgba(255,255,255,0.08)', margin: '8px 0' }} />
            <div style={{ ...styles.infoRow, color: '#FFD700', fontWeight: 700, fontSize: 16, fontFamily: "'Orbitron', monospace" }}>
              <span>Total Amount</span><span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Shipping Address */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><MapPin size={18} color="#00D4FF" /> Shipping Address</h3>
            <div style={{ color: '#CBD5E1', lineHeight: 1.7, fontSize: 13 }}>
              <strong style={{ color: '#fff', fontSize: 14 }}>{order.shippingAddress?.name}</strong><br />
              {order.shippingAddress?.street}<br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}<br />
              📞 {order.shippingAddress?.phone}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, gap: 12 },
  statusBadge: { padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700 },
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 20, marginBottom: 16 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Orbitron', monospace", fontSize: 14, color: '#fff', marginBottom: 16 },
  trackCircle: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  estimatedDelivery: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, padding: '12px', background: 'rgba(0,212,255,0.05)', borderRadius: 8, flexWrap: 'wrap', gap: 6 },
  item: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  itemImg: { width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: '#1A2235', flexShrink: 0 },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13, color: '#94A3B8' }
};
