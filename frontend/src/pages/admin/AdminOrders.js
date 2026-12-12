import { useEffect, useState } from 'react';
import { orderAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { AdminLayout } from './AdminDashboard';

const STATUS_COLORS = { Processing: '#F59E0B', Confirmed: '#00D4FF', Shipped: '#8B5CF6', 'Out for Delivery': '#FF6B35', Delivered: '#10B981', Cancelled: '#EF4444' };
const ALL_STATUSES = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    orderAPI.getAll().then(res => setOrders(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o));
      toast.success(`Order ${status} ✅`);
    } catch (err) { toast.error('Update failed'); }
  };

  const filtered = filter ? orders.filter(o => o.orderStatus === filter) : orders;

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={styles.pageTitle}>Orders ({orders.length})</h1>
        <select value={filter} onChange={e => setFilter(e.target.value)} style={styles.filterSelect}>
          <option value="">All Orders</option>
          {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <div className="loading-spinner">⚡ Loading...</div> : (
        <div className="admin-table-container">
          <div style={{ ...styles.table, minWidth: 720 }}>
            <div style={styles.tableHeader}>
              <span>Order ID</span><span>Customer</span><span>Amount</span><span>Payment</span><span>Status</span><span>Date</span><span>Update</span>
            </div>
            {filtered.map(order => (
              <div key={order._id} style={styles.tableRow}>
                <span style={{ color: '#00D4FF', fontWeight: 700, fontFamily: 'monospace', fontSize: 13 }}>#{order._id?.slice(-8).toUpperCase()}</span>
                <div>
                  <div style={{ color: '#fff', fontSize: 13 }}>{order.user?.name}</div>
                  <div style={{ color: '#64748B', fontSize: 11 }}>{order.user?.email}</div>
                </div>
                <span style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace", fontSize: 13 }}>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                <div>
                  <div style={{ color: order.paymentMethod === 'COD' ? '#F59E0B' : '#10B981', fontSize: 12, fontWeight: 700 }}>{order.paymentMethod}</div>
                  <div style={{ color: order.paymentStatus === 'Paid' ? '#10B981' : '#64748B', fontSize: 11 }}>{order.paymentStatus}</div>
                </div>
                <span style={{ ...styles.badge, background: `${STATUS_COLORS[order.orderStatus]}20`, color: STATUS_COLORS[order.orderStatus], border: `1px solid ${STATUS_COLORS[order.orderStatus]}50` }}>
                  {order.orderStatus}
                </span>
                <span style={{ color: '#64748B', fontSize: 12 }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                {order.orderStatus !== 'Delivered' && order.orderStatus !== 'Cancelled' && (
                  <select value={order.orderStatus} onChange={e => handleStatusUpdate(order._id, e.target.value)} style={styles.statusSelect}>
                    {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

const styles = {
  pageTitle: { fontFamily: "'Orbitron', monospace", color: '#00D4FF', fontSize: 20 },
  filterSelect: { padding: '8px 14px', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 13, fontFamily: "'Exo 2', sans-serif", outline: 'none', cursor: 'pointer' },
  table: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 0.8fr 1.2fr 0.8fr 1.2fr', gap: 10, padding: '12px 16px', background: '#0D1117', color: '#64748B', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 },
  tableRow: { display: 'grid', gridTemplateColumns: '1.2fr 1.5fr 1fr 0.8fr 1.2fr 0.8fr 1.2fr', gap: 10, padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' },
  badge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'inline-block' },
  statusSelect: { width: '100%', padding: '6px 10px', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 6, color: '#fff', fontSize: 12, fontFamily: "'Exo 2', sans-serif", outline: 'none', cursor: 'pointer' }
};
