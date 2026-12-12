import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI, categoryAPI } from '../utils/api';
import Slider from '../components/Slider';
import ProductCard from '../components/ProductCard';
import { ArrowRight, Zap, Shield, Truck, Headphones } from 'lucide-react';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryProducts, setCategoryProducts] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, newRes, catRes] = await Promise.all([productAPI.getFeatured(), productAPI.getNewArrivals(), categoryAPI.getAll()]);
        setFeatured(featRes.data);
        setNewArrivals(newRes.data);
        setCategories(catRes.data);
        const catProds = {};
        for (const cat of catRes.data.slice(0, 3)) {
          const res = await productAPI.getByCategory(cat.slug);
          catProds[cat.slug] = res.data.slice(0, 4);
        }
        setCategoryProducts(catProds);
      } catch (err) { console.error(err); }
    };
    load();
  }, []);

  return (
    <div>
      <style>{`
        .features-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .cat-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; }
        .cat-card { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px; background: #111827; border: 1px solid rgba(0,212,255,0.15); border-radius: 12px; text-decoration: none; transition: all 0.3s; }
        .cat-card:hover { border-color: #00D4FF; transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0,212,255,0.15); }
        .banner { background: linear-gradient(135deg, #1A1035, #0D1B2A); border: 1px solid rgba(139,92,246,0.3); border-radius: 16px; padding: 40px; margin-bottom: 40px; display: flex; justify-content: space-between; align-items: center; }
        @media (max-width: 1024px) {
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cat-grid { grid-template-columns: repeat(4, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
          .cat-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 8px !important; }
          .cat-card { padding: 12px 6px !important; }
          .cat-icon { width: 48px !important; height: 48px !important; font-size: 24px !important; }
          .cat-name { font-size: 11px !important; }
          .banner { flex-direction: column !important; padding: 24px !important; text-align: center; }
          .banner-emojis { font-size: 40px !important; }
          .section-header { flex-direction: column !important; align-items: flex-start !important; gap: 8px !important; }
          .grid-4 { grid-template-columns: repeat(2, 1fr) !important; gap: 12px !important; }
        }
        @media (max-width: 480px) {
          .features-grid { grid-template-columns: 1fr !important; }
          .cat-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
        }
      `}</style>

      <Slider />

      {/* Features */}
      <div style={{ background: 'rgba(17,24,39,0.8)', borderTop: '1px solid rgba(0,212,255,0.1)', borderBottom: '1px solid rgba(0,212,255,0.1)', padding: '18px 0' }}>
        <div className="container features-grid">
          {[
            { icon: Truck, title: 'Free Delivery', desc: 'Orders above ₹999', color: '#00D4FF' },
            { icon: Shield, title: 'Secure Payment', desc: '100% secure', color: '#10B981' },
            { icon: Zap, title: 'Express Delivery', desc: 'Same day available', color: '#FFD700' },
            { icon: Headphones, title: '24/7 Support', desc: 'Always here for you', color: '#FF6B35' }
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: color + '15', border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color, fontFamily: "'Orbitron', monospace" }}>{title}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container" style={{ padding: '0 16px' }}>

        {/* Categories */}
        <section style={{ marginBottom: 50 }}>
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20, paddingTop: 36 }}>
            <div>
              <h2 className="section-title">Shop by Category</h2>
              <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Browse all electronics</p>
            </div>
            <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#00D4FF', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>View All <ArrowRight size={15} /></Link>
          </div>
          <div className="cat-grid">
            {categories.map(cat => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} className="cat-card">
                <div className="cat-icon" style={{ width: 56, height: 56, borderRadius: 14, background: cat.color + '20', border: `2px solid ${cat.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{cat.icon}</div>
                <span className="cat-name" style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1', textAlign: 'center' }}>{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured */}
        {featured.length > 0 && (
          <section style={{ marginBottom: 50 }}>
            <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
              <div><h2 className="section-title">⭐ Featured Products</h2><p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Handpicked best sellers</p></div>
              <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#00D4FF', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>View All <ArrowRight size={15} /></Link>
            </div>
            <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {featured.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </section>
        )}

        {/* Banner */}
        <div className="banner">
          <div>
            <div style={{ display: 'inline-block', background: '#FF6B35', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: 1, marginBottom: 10 }}>LIMITED TIME DEAL</div>
            <h2 style={{ fontFamily: "'Orbitron', monospace", fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', fontWeight: 900, color: '#fff', marginBottom: 8 }}>Up to 40% OFF on Gaming</h2>
            <p style={{ color: '#94A3B8', marginBottom: 18, fontSize: 14 }}>PS5, Xbox, Gaming Laptops & Accessories</p>
            <Link to="/products?category=Gaming" className="btn btn-secondary">Shop Gaming Now</Link>
          </div>
          <div className="banner-emojis" style={{ fontSize: 56, letterSpacing: 8, opacity: 0.6 }}>🎮 🕹️ 👾</div>
        </div>

        {/* New Arrivals */}
        {newArrivals.length > 0 && (
          <section style={{ marginBottom: 50 }}>
            <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
              <div><h2 className="section-title">🆕 New Arrivals</h2><p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Latest tech just dropped</p></div>
              <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#00D4FF', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>View All <ArrowRight size={15} /></Link>
            </div>
            <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {newArrivals.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </section>
        )}

        {/* Category Sections */}
        {categories.slice(0, 3).map(cat => (
          categoryProducts[cat.slug]?.length > 0 && (
            <section key={cat.slug} style={{ marginBottom: 50 }}>
              <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
                <div><h2 className="section-title">{cat.icon} {cat.name}</h2><p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>Top picks in {cat.name}</p></div>
                <Link to={`/products?category=${cat.slug}`} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#00D4FF', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>View All <ArrowRight size={15} /></Link>
              </div>
              <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                {categoryProducts[cat.slug].map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          )
        ))}
      </div>
    </div>
  );
}
