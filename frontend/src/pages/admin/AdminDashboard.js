import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adminAPI } from '../../utils/api';
import { Users, Package, ShoppingBag, DollarSign, AlertTriangle } from 'lucide-react';

function AdminLayout({ children }) {
  const location = useLocation();

  return (
    <div className="admin-layout">
      <style>{`
        .admin-layout { display: flex; min-height: calc(100vh - 120px); }
        .admin-sidebar { width: 220px; background: #0D1117; border-right: 1px solid rgba(0,212,255,0.15); padding: 24px 0; flex-shrink: 0; }
        .admin-side-title { font-family: 'Orbitron', monospace; font-size: 14px; color: #00D4FF; padding: 0 20px 20px; border-bottom: 1px solid rgba(0,212,255,0.1); margin-bottom: 8px; }
        .admin-nav-list { display: flex; flex-direction: column; }
        .admin-nav-item { display: block; padding: 12px 20px; color: #94A3B8; font-size: 14px; text-decoration: none; transition: all 0.2s; }
        .admin-nav-item.active { color: #00D4FF; font-weight: 700; background: rgba(0,212,255,0.12); border-left: 3px solid #00D4FF; }
        .admin-main { flex: 1; padding: 24px; min-width: 0; overflow-x: auto; }
        .admin-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
        .admin-two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }

        @media (max-width: 768px) {
          .admin-layout { flex-direction: column !important; }
          .admin-sidebar { width: 100% !important; padding: 10px 12px !important; border-right: none !important; border-bottom: 1px solid rgba(0,212,255,0.15) !important; box-sizing: border-box !important; }
          .admin-side-title { display: none !important; }
          .admin-nav-list { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; flex-direction: row !important; }
          .admin-nav-item { padding: 10px 4px !important; text-align: center !important; font-size: 11px !important; background: rgba(0,212,255,0.08) !important; border-radius: 8px !important; border: 1px solid rgba(0,212,255,0.15) !important; border-left: none !important; display: flex !important; align-items: center !important; justify-content: center !important; }
          .admin-nav-item.active { border: 1px solid #00D4FF !important; border-left: none !important; }
          .admin-main { padding: 16px 12px !important; }
          .admin-two-cols { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <aside className="admin-sidebar">
        <h3 className="admin-side-title">⚡ Admin Panel</h3>
        <div className="admin-nav-list">
          {[
            { to: '/admin', label: '📊 Dashboard' },
            { to: '/admin/products', label: '📦 Products' },
            { to: '/admin/orders', label: '🛒 Orders' },
            { to: '/admin/users', label: '👥 Users' },
          ].map(({ to, label }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to} className={`admin-nav-item ${active ? 'active' : ''}`}>
                {label}
              </Link>
            );
          })}
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><div className="loading-spinner">⚡ Loading...</div></AdminLayout>;

  const stats = [
    { icon: DollarSign, label: 'Total Revenue', value: `₹${data?.totalRevenue?.toLocaleString('en-IN') || 0}`, color: '#FFD700', bg: 'rgba(255,215,0,0.1)' },
    { icon: ShoppingBag, label: 'Total Orders', value: data?.totalOrders || 0, color: '#00D4FF', bg: 'rgba(0,212,255,0.1)' },
    { icon: Package, label: 'Products', value: data?.totalProducts || 0, color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' },
    { icon: Users, label: 'Customers', value: data?.totalUsers || 0, color: '#10B981', bg: 'rgba(16,185,129,0.1)' },
  ];

  return (
    <AdminLayout>
      <h1 style={styles.pageTitle}>Dashboard</h1>

      {/* Stats Grid */}
      <div className="admin-stats-grid">
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} style={{ ...styles.statCard, background: bg, border: `1px solid ${color}30` }}>
            <div style={{ ...styles.statIcon, background: bg }}><Icon size={24} color={color} /></div>
            <div>
              <div style={{ color: '#64748B', fontSize: 13, marginBottom: 4 }}>{label}</div>
              <div style={{ color, fontSize: 24, fontWeight: 900, fontFamily: "'Orbitron', monospace" }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-two-cols">
        {/* Recent Orders */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Recent Orders</h3>
            <Link to="/admin/orders" style={{ color: '#00D4FF', fontSize: 13 }}>View All →</Link>
          </div>
          {data?.recentOrders?.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} style={styles.listItem}>
              <div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>#{order._id?.slice(-6).toUpperCase()}</div>
                <div style={{ color: '#64748B', fontSize: 12 }}>{order.user?.name || 'Unknown'}</div>
              </div>
              <span style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace", fontSize: 14 }}>
                ₹{order.totalAmount?.toLocaleString('en-IN')}
              </span>
              <span style={{ ...styles.badge, background: order.orderStatus === 'Delivered' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: order.orderStatus === 'Delivered' ? '#10B981' : '#F59E0B' }}>
                {order.orderStatus}
              </span>
            </Link>
          ))}
        </div>

        {/* Low Stock */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}><AlertTriangle size={16} color="#F59E0B" /> Low Stock Alert</h3>
            <Link to="/admin/products" style={{ color: '#00D4FF', fontSize: 13 }}>Manage →</Link>
          </div>
          {data?.lowStockProducts?.length === 0 && <div style={{ color: '#10B981', fontSize: 14, padding: '10px 0' }}>✓ All products well stocked!</div>}
          {data?.lowStockProducts?.map(p => (
            <div key={p._id} style={styles.listItem}>
              <div style={{ flex: 1 }}>
                <div style={{ color: '#fff', fontSize: 14 }}>{p.name}</div>
                <div style={{ color: '#64748B', fontSize: 12 }}>{p.category}</div>
              </div>
              <span style={{ color: '#EF4444', fontWeight: 700, fontSize: 14 }}>{p.stock} left</span>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

export { AdminLayout };

const styles = {
  pageTitle: { fontFamily: "'Orbitron', monospace", color: '#00D4FF', fontSize: 22, marginBottom: 24 },
  statCard: { borderRadius: 12, padding: '20px', display: 'flex', alignItems: 'center', gap: 16 },
  statIcon: { width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 20, marginBottom: 16 },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Orbitron', monospace", fontSize: 14, color: '#fff' },
  listItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', textDecoration: 'none', color: 'inherit' },
  badge: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }
};
