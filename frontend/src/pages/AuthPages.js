import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AppContext';
import { toast } from 'react-toastify';
import { Zap, Eye, EyeOff } from 'lucide-react';

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data);
      toast.success(`Welcome back, ${res.data.name}! ⚡`);
      navigate(res.data.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}><Zap size={28} color="#00D4FF" /><span style={styles.logoText}>ELECTRO<span style={{ color: '#FF6B35' }}>MART</span></span></div>
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Sign in to your account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Email Address</label>
            <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" />
          </div>
          <div className="form-group"><label>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" style={{ paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn}>{showPass ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? '⚡ Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* <div style={styles.demo}>
          <span style={{ color: '#64748B', fontSize: 12 }}>Demo credentials:</span>
          <button style={styles.demoBtn} onClick={() => setForm({ email: 'admin@electromart.com', password: 'admin123' })}>Admin Login</button>
          <button style={styles.demoBtn} onClick={() => setForm({ email: 'user@test.com', password: 'user123' })}>User Login</button>
        </div> */}

        <p style={styles.switchText}>Don't have an account? <Link to="/register" style={{ color: '#00D4FF' }}>Register here</Link></p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      const res = await authAPI.register({ name: form.name, email: form.email, password: form.password });
      login(res.data);
      toast.success(`Welcome to ElectroMart, ${res.data.name}! 🎉`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}><Zap size={28} color="#00D4FF" /><span style={styles.logoText}>ELECTRO<span style={{ color: '#FF6B35' }}>MART</span></span></div>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Join India's #1 electronics store</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Full Name</label>
            <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
          </div>
          <div className="form-group"><label>Email Address</label>
            <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" />
          </div>
          <div className="form-group"><label>Password</label>
            <input type="password" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" />
          </div>
          <div className="form-group"><label>Confirm Password</label>
            <input type="password" required value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} placeholder="Repeat password" />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? '⚡ Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={styles.switchText}>Already have an account? <Link to="/login" style={{ color: '#00D4FF' }}>Sign in here</Link></p>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 200px)', padding: '30px 16px' },
  card: { background: '#111827', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 16, padding: '40px', width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' },
  logo: { display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 24 },
  logoText: { fontFamily: "'Orbitron', monospace", fontSize: 22, fontWeight: 900, color: '#00D4FF' },
  title: { fontFamily: "'Orbitron', monospace", fontSize: 22, textAlign: 'center', color: '#fff', marginBottom: 4 },
  subtitle: { color: '#64748B', textAlign: 'center', marginBottom: 28, fontSize: 14 },
  submitBtn: { width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 8 },
  eyeBtn: { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex' },
  demo: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' },
  demoBtn: { background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 6, color: '#00D4FF', padding: '4px 10px', fontSize: 12, cursor: 'pointer' },
  switchText: { textAlign: 'center', color: '#64748B', fontSize: 14, marginTop: 20 }
};

export default LoginPage;
