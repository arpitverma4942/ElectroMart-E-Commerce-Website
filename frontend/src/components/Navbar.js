import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../context/AppContext';
import { ShoppingCart, Search, Menu, X, User, Package, LogOut, Settings, Zap } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { navigate(`/products?search=${search}`); setSearch(''); setMenuOpen(false); }
  };

  const categories = ['Mobiles', 'Laptops', 'TVs', 'Audio', 'Cameras', 'Tablets', 'Gaming', 'Accessories'];

  return (
    <nav style={styles.nav}>
      <style>{`
        .navbar-search { flex: 1; display: flex; max-width: 500px; }
        .navbar-menu-btn { display: none; background: none; border: none; color: #fff; cursor: pointer; padding: 6px; }
        .category-nav-wrap { background: rgba(17,24,39,0.98); backdrop-filter: blur(10px); border-bottom: 1px solid rgba(0,212,255,0.1); }
        @media (max-width: 768px) {
          .navbar-search { display: none !important; }
          .navbar-menu-btn { display: flex !important; align-items: center; }
          .category-nav-wrap { display: none; }
          .navbar-logo-text { font-size: 16px !important; }
        }
        .dropdown-item:hover { background: rgba(0,212,255,0.1); color: #00D4FF; }
      `}</style>

      {/* Top Bar */}
      <div style={styles.topBar}>
        <div className="container" style={styles.topInner}>
          <span style={styles.topText}>🚀 Free Delivery on orders above ₹999 | COD Available</span>
          <span style={styles.topText} id="top-phone">📞 1800-123-4567</span>
        </div>
      </div>

      {/* Main Nav */}
      <div style={styles.mainNav}>
        <div className="container" style={styles.mainInner}>
          <Link to="/" style={styles.logo}>
            <Zap size={22} color="#00D4FF" />
            <span className="navbar-logo-text" style={styles.logoText}>ELECTRO<span style={{ color: '#FF6B35' }}>MART</span></span>
          </Link>

          <form onSubmit={handleSearch} className="navbar-search">
            <input type="text" placeholder="Search products, brands..." value={search}
              onChange={e => setSearch(e.target.value)} style={styles.searchInput} />
            <button type="submit" style={styles.searchBtn}><Search size={18} /></button>
          </form>

          <div style={styles.rightIcons}>
            <Link to="/cart" style={styles.iconBtn}>
              <ShoppingCart size={22} />
              {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
            </Link>

            {user ? (
              <div style={{ position: 'relative', zIndex: 1001 }}>
                <button style={styles.userBtn} onClick={() => setDropdownOpen(!dropdownOpen)}>
                  <div style={styles.avatar}>{user.name[0].toUpperCase()}</div>
                </button>
                {dropdownOpen && (
                  <div style={styles.dropdown}>
                    <div style={styles.dropdownHeader}>
                      <strong style={{ color: '#fff', fontSize: 14 }}>{user.name}</strong>
                      <small style={{ color: '#94A3B8', fontSize: 11 }}>{user.email}</small>
                    </div>
                    {[
                      { to: '/profile', icon: <User size={15}/>, label: 'Profile' },
                      { to: '/orders', icon: <Package size={15}/>, label: 'My Orders' },
                      ...(user.role === 'admin' ? [{ to: '/admin', icon: <Settings size={15}/>, label: 'Admin Panel' }] : [])
                    ].map(item => (
                      <Link key={item.to} to={item.to} className="dropdown-item"
                        style={styles.dropItem} onClick={() => setDropdownOpen(false)}>
                        {item.icon} {item.label}
                      </Link>
                    ))}
                    <hr style={{ border: '1px solid rgba(255,255,255,0.08)', margin: '4px 0' }} />
                    <button className="dropdown-item" style={{ ...styles.dropItem, background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: '#EF4444' }}
                      onClick={() => { logout(); setDropdownOpen(false); navigate('/'); }}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary" style={{ padding: '8px 14px', fontSize: 13 }}>Login</Link>
            )}

            <button className="navbar-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Category Nav - Desktop */}
      <div className="category-nav-wrap">
        <div className="container" style={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none',}}>
          {categories.map(cat => (
            <Link key={cat} to={`/products?category=${cat}`} style={styles.catLink}
              onMouseEnter={e => { e.target.style.color = '#00D4FF'; e.target.style.borderBottomColor = '#00D4FF'; }}
              onMouseLeave={e => { e.target.style.color = '#CBD5E1'; e.target.style.borderBottomColor = 'transparent'; }}>
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <form onSubmit={handleSearch} style={{ display: 'flex', marginBottom: 14 }}>
            <input type="text" placeholder="Search products..." value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ ...styles.searchInput, flex: 1, borderRadius: '8px 0 0 8px' }} />
            <button type="submit" style={{ ...styles.searchBtn, borderRadius: '0 8px 8px 0' }}><Search size={16} /></button>
          </form>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 12 }}>
            {categories.map(cat => (
              <Link key={cat} to={`/products?category=${cat}`}
                style={{ padding: '8px 4px', background: 'rgba(0,212,255,0.08)', borderRadius: 8, color: '#CBD5E1', fontSize: 11, textAlign: 'center', fontWeight: 600, textDecoration: 'none' }}
                onClick={() => setMenuOpen(false)}>
                {cat}
              </Link>
            ))}
          </div>
          {!user && (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: { position: 'sticky', top: 0, zIndex: 1000, fontFamily: "'Exo 2', sans-serif" },
  topBar: { background: 'linear-gradient(90deg, #0099BB, #00D4FF)', padding: '5px 0' },
  topInner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  topText: { fontSize: 11, color: '#000', fontWeight: 600 },
  mainNav: { position: 'relative', zIndex: 100, background: 'rgba(10,14,26,0.98)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(0,212,255,0.2)', padding: '10px 0' },
  mainInner: { display: 'flex', alignItems: 'center', gap: 12 },
  logo: { display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none', flexShrink: 0 },
  logoText: { fontFamily: "'Orbitron', monospace", fontSize: 18, fontWeight: 900, color: '#00D4FF', letterSpacing: 1 },
  searchInput: { flex: 1, padding: '9px 14px', background: 'rgba(26,34,53,0.9)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: '8px 0 0 8px', color: '#fff', fontSize: 14, fontFamily: "'Exo 2', sans-serif", outline: 'none', minWidth: 0 },
  searchBtn: { padding: '9px 14px', background: 'linear-gradient(135deg, #00D4FF, #0099BB)', border: 'none', borderRadius: '0 8px 8px 0', color: '#000', cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 },
  rightIcons: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, marginLeft: 'auto' },
  iconBtn: { position: 'relative', display: 'flex', alignItems: 'center', padding: 7, color: '#fff' },
  cartBadge: { position: 'absolute', top: 0, right: 0, background: '#FF6B35', color: '#fff', borderRadius: '50%', width: 17, height: 17, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  userBtn: { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #00D4FF, #FF6B35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15, color: '#000' },
  dropdown: { position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: '#111827', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 12, minWidth: 200, boxShadow: '0 20px 40px rgba(0,0,0,0.8)', zIndex: 9999, overflow: 'hidden' },
  dropdownHeader: { padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 2 },
  dropItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', color: '#CBD5E1', fontSize: 13, transition: 'all 0.15s', textDecoration: 'none' },
  catLink: { padding: '9px 14px', color: '#CBD5E1', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', transition: 'all 0.2s', borderBottom: '2px solid transparent', display: 'block', textDecoration: 'none' },
  mobileMenu: { background: '#0A0E1A', padding: '14px 16px', borderBottom: '1px solid rgba(0,212,255,0.2)' },
};
