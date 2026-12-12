import { useEffect, useState } from 'react';
import { adminAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { AdminLayout } from './AdminDashboard';
import { Trash2, Search } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminAPI.getUsers().then(res => setUsers(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try { await adminAPI.deleteUser(id); setUsers(prev => prev.filter(u => u._id !== id)); toast.success('User deleted'); }
    catch (err) { toast.error('Delete failed'); }
  };

  const filtered = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={styles.pageTitle}>Users ({users.length})</h1>
        <div style={styles.searchBox}>
          <Search size={16} color="#64748B" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." style={styles.searchInput} />
        </div>
      </div>

      {loading ? <div className="loading-spinner">⚡ Loading...</div> : (
        <div className="admin-table-container">
          <div style={{ ...styles.table, minWidth: 620 }}>
            <div style={styles.tableHeader}>
              <span>User</span><span>Email</span><span>Role</span><span>Joined</span><span>Actions</span>
            </div>
            {filtered.map(user => (
              <div key={user._id} style={styles.tableRow}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={styles.avatar}>{user.name?.[0]?.toUpperCase()}</div>
                  <span style={{ color: '#fff', fontSize: 14 }}>{user.name}</span>
                </div>
                <span style={{ color: '#64748B', fontSize: 13 }}>{user.email}</span>
                <span style={{ ...styles.roleBadge, background: user.role === 'admin' ? 'rgba(0,212,255,0.2)' : 'rgba(100,116,139,0.2)', color: user.role === 'admin' ? '#00D4FF' : '#94A3B8', border: `1px solid ${user.role === 'admin' ? '#00D4FF' : '#475569'}` }}>
                  {user.role === 'admin' ? '⚡ Admin' : '👤 User'}
                </span>
                <span style={{ color: '#64748B', fontSize: 13 }}>{new Date(user.createdAt).toLocaleDateString('en-IN')}</span>
                {user.role !== 'admin' && (
                  <button onClick={() => handleDelete(user._id, user.name)} style={styles.deleteBtn}><Trash2 size={15} /> Delete</button>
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
  searchBox: { display: 'flex', alignItems: 'center', gap: 8, background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, padding: '8px 12px' },
  searchInput: { background: 'none', border: 'none', color: '#fff', fontSize: 13, outline: 'none', fontFamily: "'Exo 2', sans-serif", width: 200 },
  table: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr', gap: 12, padding: '12px 16px', background: '#0D1117', color: '#64748B', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr', gap: 12, padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #00D4FF, #FF6B35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#000', fontSize: 14 },
  roleBadge: { padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'inline-block' },
  deleteBtn: { display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 6, color: '#EF4444', padding: '7px 12px', cursor: 'pointer', fontSize: 13 }
};
