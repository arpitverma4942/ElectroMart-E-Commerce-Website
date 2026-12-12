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
    <div className="container" style={{ padding: '30px 16px' }}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 4 }}>Order Details</h1>
          <span style={{ color: '#64748B', fontSize: 14 }}>#{order._id?.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ ...styles.statusBadge, background: `${STATUS_COLORS[order.orderStatus]}20`, color: STATUS_COLORS[order.orderStatus], border: `1px solid ${STATUS_COLORS[order.orderStatus]}` }}>
            {order.orderStatus}
          </span>
          {['Processing', 'Confirmed'].includes(order.orderStatus) && (
            <button onClick={handleCancel} className="btn btn-danger" style={{ fontSize: 13, padding: '8px 16px' }}>Cancel Order</button>
          )}
        </div>
      </div>

      <div style={styles.grid}>
        {/* Left */}
        <div style={{ flex: 1 }}>
          {/* Order Tracking */}
          {order.orderStatus !== 'Cancelled' && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}><Truck size={18} color="#00D4FF" /> Order Tracking</h3>
              <div style={styles.tracker}>
                {STATUS_STEPS.map((status, i) => {
                  const Icon = STATUS_ICONS[status];
                  const done = i <= currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={status} style={styles.trackStep}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ ...styles.trackCircle, background: done ? STATUS_COLORS[order.orderStatus] : '#1A2235', border: `2px solid ${done ? STATUS_COLORS[order.orderStatus] : '#374151'}` }}>
                          <Icon size={16} color={done ? '#000' : '#374151'} />
                        </div>
                        {i < STATUS_STEPS.length - 1 && (
                          <div style={{ width: 2, flex: 1, background: i < currentStep ? STATUS_COLORS[order.orderStatus] : '#1A2235', minHeight: 40 }} />
                        )}
                      </div>
                      <div style={{ paddingBottom: 32 }}>
                        <div style={{ fontWeight: 700, color: done ? '#fff' : '#374151', fontSize: 14 }}>{status}</div>
                        {order.statusHistory?.find(h => h.status === status) && (
                          <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>
                            {new Date(order.statusHistory.find(h => h.status === status).timestamp).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={styles.estimatedDelivery}>
                <span style={{ color: '#64748B' }}>Estimated Delivery:</span>
                <strong style={{ color: '#00D4FF' }}>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>
              </div>
            </div>
          )}

          {/* Items */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><Package size={18} color="#00D4FF" /> Order Items</h3>
            {order.items?.map((item, i) => (
              <div key={i} style={styles.item}>
                <img src={item.image} alt={item.name} style={styles.itemImg} onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=60'} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: '#F1F5F9', fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: '#64748B', fontSize: 13 }}>Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</div>
                </div>
                <strong style={{ color: '#FFD700', fontFamily: "'Orbitron', monospace" }}>₹{(item.price * item.quantity)?.toLocaleString('en-IN')}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div style={{ width: 300, flexShrink: 0 }}>
          {/* Payment Info */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>💳 Payment</h3>
            <div style={styles.infoRow}><span>Method</span><span>{order.paymentMethod}</span></div>
            <div style={styles.infoRow}><span>Status</span>
              <span style={{ color: order.paymentStatus === 'Paid' ? '#10B981' : '#F59E0B' }}>{order.paymentStatus}</span>
            </div>
            {order.paymentInfo?.cardLast4 && <div style={styles.infoRow}><span>Card</span><span>**** **** **** {order.paymentInfo.cardLast4}</span></div>}
            {order.paymentInfo?.transactionId && <div style={styles.infoRow}><span>Transaction ID</span><span style={{ fontSize: 12, fontFamily: 'monospace' }}>{order.paymentInfo.transactionId}</span></div>}
            <hr style={{ border: '1px solid rgba(255,255,255,0.05)', margin: '12px 0' }} />
            <div style={styles.infoRow}><span>Subtotal</span><span>₹{order.subtotal?.toLocaleString('en-IN')}</span></div>
            <div style={styles.infoRow}><span>Shipping</span><span style={{ color: order.shippingCharge === 0 ? '#10B981' : '#fff' }}>{order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}</span></div>
            <div style={styles.infoRow}><span>Tax</span><span>₹{order.tax?.toLocaleString('en-IN')}</span></div>
            <div style={{ ...styles.infoRow, color: '#FFD700', fontWeight: 700, fontSize: 16, fontFamily: "'Orbitron', monospace" }}>
              <span>Total</span><span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Shipping Address */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><MapPin size={18} color="#00D4FF" /> Shipping Address</h3>
            <div style={{ color: '#CBD5E1', lineHeight: 1.7, fontSize: 14 }}>
              <strong style={{ color: '#fff' }}>{order.shippingAddress?.name}</strong><br />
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  statusBadge: { padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  grid: { display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' },
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 20, marginBottom: 16 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Orbitron', monospace", fontSize: 14, color: '#fff', marginBottom: 20 },
  tracker: { display: 'flex', gap: 16 },
  trackStep: { display: 'flex', gap: 12, flex: 1, flexDirection: 'row' },
  trackCircle: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  estimatedDelivery: { display: 'flex', justifyContent: 'space-between', marginTop: 16, padding: '12px', background: 'rgba(0,212,255,0.05)', borderRadius: 8, fontSize: 14 },
  item: { display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  itemImg: { width: 56, height: 56, borderRadius: 8, objectFit: 'cover', background: '#1A2235' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13, color: '#94A3B8' }
};
