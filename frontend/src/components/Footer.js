import { Link } from 'react-router-dom';
import { Zap, Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: '#080C18', borderTop: '1px solid rgba(0,212,255,0.2)', marginTop: 60 }}>
      <style>{`
        .newsletter-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr; gap: 40px; }
        .footer-link:hover { color: #00D4FF !important; }
        @media (max-width: 1024px) { .footer-grid { grid-template-columns: 1fr 1fr !important; } }
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr 1fr !important; gap: 24px !important; }
          .newsletter-inner { flex-direction: column !important; }
          .newsletter-form { max-width: 100% !important; width: 100% !important; }
        }
        @media (max-width: 480px) { .footer-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Newsletter */}
      <div style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(255,107,53,0.08))', borderBottom: '1px solid rgba(0,212,255,0.12)', padding: '26px 0' }}>
        <div className="container newsletter-inner">
          <div>
            <h3 style={{ fontFamily: "'Orbitron', monospace", fontSize: 16, color: '#00D4FF', marginBottom: 4 }}>Subscribe to Newsletter</h3>
            <p style={{ color: '#94A3B8', fontSize: 13 }}>Get latest deals & updates!</p>
          </div>
          <div className="newsletter-form" style={{ display: 'flex', flex: 1, maxWidth: 380 }}>
            <input type="email" placeholder="Enter your email" style={{ flex: 1, padding: '10px 14px', background: 'rgba(26,34,53,0.9)', border: '1px solid rgba(0,212,255,0.3)', borderRight: 'none', borderRadius: '8px 0 0 8px', color: '#fff', fontSize: 13, fontFamily: "'Exo 2', sans-serif", outline: 'none', minWidth: 0 }} />
            <button className="btn btn-primary" style={{ borderRadius: '0 8px 8px 0', flexShrink: 0 }}>Subscribe</button>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ padding: '44px 0 28px' }}>
        <div className="container footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Zap size={22} color="#00D4FF" />
              <span style={{ fontFamily: "'Orbitron', monospace", fontSize: 18, fontWeight: 900, color: '#00D4FF' }}>ELECTRO<span style={{ color: '#FF6B35' }}>MART</span></span>
            </div>
            <p style={{ color: '#64748B', fontSize: 13, lineHeight: 1.6, marginBottom: 18 }}>India's most trusted electronics store. Premium products, unbeatable prices.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00D4FF' }}><Icon size={16} /></a>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: '#00D4FF', letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' }}>Categories</h4>
            {['Mobiles', 'Laptops', 'TVs', 'Audio', 'Cameras', 'Gaming', 'Tablets', 'Accessories'].map(cat => (
              <Link key={cat} to={`/products?category=${cat}`} className="footer-link" style={{ display: 'block', color: '#64748B', fontSize: 13, padding: '4px 0', textDecoration: 'none', transition: 'color 0.2s' }}>{cat}</Link>
            ))}
          </div>

          <div>
            <h4 style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: '#00D4FF', letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' }}>Quick Links</h4>
            {[['Home', '/'], ['Products', '/products'], ['My Orders', '/orders'], ['Profile', '/profile'], ['About Us', '#'], ['Contact', '#']].map(([l, t]) => (
              <Link key={l} to={t} className="footer-link" style={{ display: 'block', color: '#64748B', fontSize: 13, padding: '4px 0', textDecoration: 'none', transition: 'color 0.2s' }}>{l}</Link>
            ))}
          </div>

          <div>
            <h4 style={{ fontFamily: "'Orbitron', monospace", fontSize: 12, color: '#00D4FF', letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase' }}>Contact</h4>
            {[
              [MapPin, '123 Tech Hub, Cyber City, Mumbai - 400001'],
              [Phone, '1800-123-4567 (Toll Free)'],
              [Mail, 'support@electromart.in']
            ].map(([Icon, text]) => (
              <div key={text} style={{ display: 'flex', gap: 10, marginBottom: 12, color: '#64748B', fontSize: 13, alignItems: 'flex-start', lineHeight: 1.5 }}>
                <Icon size={14} style={{ color: '#00D4FF', flexShrink: 0, marginTop: 2 }} /><span>{text}</span>
              </div>
            ))}
            <div style={{ marginTop: 16 }}>
              <h5 style={{ color: '#94A3B8', fontSize: 11, marginBottom: 8, fontFamily: "'Orbitron', sans-serif", letterSpacing: 1 }}>SAFE PAYMENTS</h5>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['💳 Visa', '💳 Mastercard', '🏦 UPI', '💵 COD'].map(p => (
                  <span key={p} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '3px 8px', fontSize: 11, color: '#94A3B8' }}>{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '14px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, color: '#475569', fontSize: 12 }}>
          <span>© 2024 ElectroMart. All rights reserved.</span>
          <span>Made with ❤️ in India | Anand Kumar</span>
        </div>
      </div>
    </footer>
  );
}
