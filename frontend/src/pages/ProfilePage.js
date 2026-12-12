import { useState } from 'react';
import { useAuth } from '../context/AppContext';
import { authAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { User, MapPin, Lock, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', address: user?.address || {} });
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateProfile({ name: form.name, address: form.address });
      login(res.data);
      toast.success('Profile updated! ✅');
    } catch (err) { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  const handlePassUpdate = async (e) => {
    e.preventDefault();
    if (passForm.new !== passForm.confirm) { toast.error("New passwords don't match"); return; }
    setLoading(true);
    try {
      await authAPI.updateProfile({ password: passForm.new });
      toast.success('Password updated! 🔐');
      setPassForm({ current: '', new: '', confirm: '' });
    } catch (err) { toast.error('Password update failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ padding: '30px 16px', maxWidth: 700 }}>
      <h1 style={{ fontFamily: "'Orbitron', monospace", color: '#00D4FF', marginBottom: 24 }}>My Profile</h1>

      {/* Avatar */}
      <div style={styles.avatarSection}>
        <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <div>
          <h2 style={{ color: '#fff', marginBottom: 4 }}>{user?.name}</h2>
          <span style={{ color: '#64748B', fontSize: 14 }}>{user?.email}</span>
          {user?.role === 'admin' && <span style={styles.adminBadge}>⚡ Admin</span>}
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {[['profile', User, 'Profile'], ['address', MapPin, 'Address'], ['password', Lock, 'Password']].map(([t, Icon, label]) => (
          <button key={t} onClick={() => setTab(t)} style={{ ...styles.tab, borderBottom: tab === t ? '2px solid #00D4FF' : '2px solid transparent', color: tab === t ? '#00D4FF' : '#64748B' }}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div style={styles.card}>
        {tab === 'profile' && (
          <form onSubmit={handleProfileUpdate}>
            <h3 style={styles.sectionTitle}>Personal Information</h3>
            <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="form-group"><label>Email</label><input value={user?.email} disabled style={{ opacity: 0.6 }} /></div>
            <button type="submit" className="btn btn-primary" disabled={loading}><Save size={16} />{loading ? 'Saving...' : 'Save Changes'}</button>
          </form>
        )}

        {tab === 'address' && (
          <form onSubmit={handleProfileUpdate}>
            <h3 style={styles.sectionTitle}>Delivery Address</h3>
            <div className="form-group"><label>Phone</label><input value={form.address.phone || ''} onChange={e => setForm(f => ({ ...f, address: { ...f.address, phone: e.target.value } }))} placeholder="10-digit phone" /></div>
            <div className="form-group"><label>Street Address</label><input value={form.address.street || ''} onChange={e => setForm(f => ({ ...f, address: { ...f.address, street: e.target.value } }))} placeholder="House no., Street, Area" /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 12 }}>
              <div className="form-group"><label>City</label><input value={form.address.city || ''} onChange={e => setForm(f => ({ ...f, address: { ...f.address, city: e.target.value } }))} /></div>
              <div className="form-group"><label>State</label><input value={form.address.state || ''} onChange={e => setForm(f => ({ ...f, address: { ...f.address, state: e.target.value } }))} /></div>
              <div className="form-group"><label>Pincode</label><input value={form.address.pincode || ''} onChange={e => setForm(f => ({ ...f, address: { ...f.address, pincode: e.target.value } }))} /></div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}><Save size={16} />{loading ? 'Saving...' : 'Save Address'}</button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={handlePassUpdate}>
            <h3 style={styles.sectionTitle}>Change Password</h3>
            <div className="form-group"><label>New Password</label><input type="password" value={passForm.new} onChange={e => setPassForm(f => ({ ...f, new: e.target.value }))} placeholder="Min 6 characters" /></div>
            <div className="form-group"><label>Confirm New Password</label><input type="password" value={passForm.confirm} onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))} placeholder="Repeat new password" /></div>
            <button type="submit" className="btn btn-primary" disabled={loading}><Lock size={16} />{loading ? 'Updating...' : 'Update Password'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

const styles = {
  avatarSection: { display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28, background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 20 },
  avatar: { width: 70, height: 70, borderRadius: '50%', background: 'linear-gradient(135deg, #00D4FF, #FF6B35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#000', flexShrink: 0 },
  adminBadge: { display: 'inline-block', background: 'rgba(0,212,255,0.2)', border: '1px solid #00D4FF', borderRadius: 20, padding: '2px 10px', fontSize: 12, color: '#00D4FF', marginLeft: 8 },
  tabs: { display: 'flex', gap: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 20 },
  tab: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: "'Exo 2', sans-serif", transition: 'all 0.2s' },
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 24 },
  sectionTitle: { fontFamily: "'Orbitron', monospace", fontSize: 15, color: '#fff', marginBottom: 20 }
};
