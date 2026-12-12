import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI, reviewAPI } from '../utils/api';
import { useCart, useAuth } from '../context/AppContext';
import { toast } from 'react-toastify';
import { ShoppingCart, Shield, Truck, RotateCcw, Plus, Minus } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);
  const [tab, setTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([productAPI.getById(id), reviewAPI.getByProduct(id)]);
        setProduct(prodRes.data);
        setReviews(revRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleAddToCart = () => { addToCart(product, quantity); toast.success(`${product.name} added to cart! 🛒`); };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    try {
      const res = await reviewAPI.create({ productId: id, ...reviewForm });
      setReviews(prev => [res.data, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted! ⭐');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="loading-spinner">⚡ Loading...</div>;
  if (!product) return <div style={{ textAlign: 'center', padding: 60, color: '#EF4444' }}>Product not found</div>;
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <style>{`
        .product-main { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-bottom: 36px; }
        .product-tabs { display: flex; gap: 0; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; overflow-x: auto; }
        .spec-grid { display: grid; grid-template-columns: 180px 1fr; }
        @media (max-width: 768px) {
          .product-main { grid-template-columns: 1fr !important; gap: 20px !important; }
          .product-actions { flex-direction: column !important; }
          .product-assurances { flex-direction: row !important; flex-wrap: wrap !important; }
          .spec-grid { grid-template-columns: 130px 1fr !important; }
        }
        @media (max-width: 480px) {
          .product-features { gap: 6px !important; }
          .product-assurances { flex-direction: column !important; }
        }
      `}</style>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', gap: 6, fontSize: 12, color: '#64748B', marginBottom: 20, flexWrap: 'wrap' }}>
        <Link to="/" style={{ color: '#00D4FF', textDecoration: 'none' }}>Home</Link> /
        <Link to="/products" style={{ color: '#00D4FF', textDecoration: 'none' }}>Products</Link> /
        <Link to={`/products?category=${product.category}`} style={{ color: '#00D4FF', textDecoration: 'none' }}>{product.category}</Link> /
        <span style={{ color: '#94A3B8' }}>{product.name}</span>
      </div>

      <div className="product-main">
        {/* Images */}
        <div>
          <div style={{ background: '#111827', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 14, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 320, position: 'relative', marginBottom: 10 }}>
            <img src={product.images?.[selectedImg] || product.images?.[0]} alt={product.name} style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }} />
            {discount > 0 && <div style={{ position: 'absolute', top: 10, right: 10, background: '#FF6B35', color: '#fff', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>-{discount}%</div>}
          </div>
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {product.images.map((img, i) => (
                <img key={i} src={img} alt="" onClick={() => setSelectedImg(i)}
                  style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, cursor: 'pointer', background: '#111827', padding: 3, border: i === selectedImg ? '2px solid #00D4FF' : '2px solid transparent' }} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ color: '#00D4FF', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{product.brand}</div>
          <h1 style={{ fontSize: 'clamp(1.2rem, 3vw, 1.7rem)', fontWeight: 700, color: '#F1F5F9', lineHeight: 1.3, marginBottom: 12 }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <span style={{ color: '#FFD700', fontSize: 16 }}>{'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5 - Math.floor(product.rating))}</span>
            <span style={{ color: '#FFD700', fontWeight: 700 }}>{product.rating}</span>
            <span style={{ color: '#64748B', fontSize: 13 }}>({product.numReviews} reviews)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 900, color: '#FFD700', fontFamily: "'Orbitron', monospace" }}>₹{product.price?.toLocaleString('en-IN')}</span>
            {product.originalPrice && <span style={{ fontSize: 16, color: '#475569', textDecoration: 'line-through' }}>₹{product.originalPrice?.toLocaleString('en-IN')}</span>}
            {discount > 0 && <span style={{ background: 'rgba(16,185,129,0.2)', color: '#10B981', border: '1px solid #10B981', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>Save ₹{(product.originalPrice - product.price)?.toLocaleString('en-IN')}</span>}
          </div>

          <div style={{ marginBottom: 16 }}>
            {product.stock > 0 ? <span style={{ color: '#10B981', fontWeight: 600 }}>✓ In Stock ({product.stock} units)</span> : <span style={{ color: '#EF4444', fontWeight: 600 }}>✗ Out of Stock</span>}
          </div>

          {product.features?.length > 0 && (
            <div className="product-features" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
              {product.features.map((f, i) => (
                <div key={i} style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 20, padding: '3px 12px', fontSize: 12, color: '#00D4FF' }}>⚡ {f}</div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
            <span style={{ color: '#94A3B8', fontSize: 13 }}>Qty:</span>
            <div style={{ display: 'flex', alignItems: 'center', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, overflow: 'hidden' }}>
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ background: 'none', border: 'none', color: '#00D4FF', padding: '8px 12px', cursor: 'pointer' }}><Minus size={14} /></button>
              <span style={{ padding: '0 14px', fontWeight: 700, color: '#fff', fontSize: 16 }}>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} style={{ background: 'none', border: 'none', color: '#00D4FF', padding: '8px 12px', cursor: 'pointer' }}><Plus size={14} /></button>
            </div>
          </div>

          <div className="product-actions" style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '13px' }}>
              <ShoppingCart size={17} /> Add to Cart
            </button>
            <Link to="/checkout" onClick={() => addToCart(product, quantity)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '13px', textAlign: 'center', display: 'flex', alignItems: 'center' }}>
              Buy Now
            </Link>
          </div>

          <div className="product-assurances" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14, background: 'rgba(0,212,255,0.05)', borderRadius: 10, border: '1px solid rgba(0,212,255,0.1)' }}>
            {[{ icon: Truck, text: 'Free Delivery above ₹999', color: '#00D4FF' }, { icon: Shield, text: '1 Year Warranty', color: '#10B981' }, { icon: RotateCcw, text: '7-Day Easy Returns', color: '#FFD700' }].map(({ icon: Icon, text, color }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon size={15} color={color} /><span style={{ fontSize: 12, color: '#94A3B8' }}>{text}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="product-tabs">
        {['description', 'specifications', 'reviews'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '11px 20px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: "'Exo 2', sans-serif", color: tab === t ? '#00D4FF' : '#64748B', borderBottom: tab === t ? '2px solid #00D4FF' : '2px solid transparent', whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
            {t.charAt(0).toUpperCase() + t.slice(1)} {t === 'reviews' ? `(${reviews.length})` : ''}
          </button>
        ))}
      </div>

      <div style={{ background: '#111827', border: '1px solid rgba(0,212,255,0.1)', borderRadius: 12, padding: '20px' }}>
        {tab === 'description' && <p style={{ color: '#94A3B8', lineHeight: 1.8, fontSize: 14 }}>{product.description}</p>}

        {tab === 'specifications' && (
          <div>
            {product.specifications && Object.entries(product.specifications).map(([k, v]) => (
              <div key={k} className="spec-grid" style={{ display: 'grid', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: '#64748B', fontSize: 13, fontWeight: 600 }}>{k}</span>
                <span style={{ color: '#CBD5E1', fontSize: 13 }}>{v}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'reviews' && (
          <div>
            {user && (
              <form onSubmit={handleReview} style={{ background: '#1A2235', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 18, marginBottom: 24 }}>
                <h4 style={{ color: '#00D4FF', marginBottom: 14, fontFamily: "'Orbitron', monospace", fontSize: 14 }}>Write a Review</h4>
                <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                  {[1,2,3,4,5].map(s => (
                    <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: s <= reviewForm.rating ? '#FFD700' : '#374151' }}>★</button>
                  ))}
                </div>
                <div className="form-group"><input placeholder="Review title" value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} /></div>
                <div className="form-group"><textarea rows="3" required placeholder="Your review..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} style={{ resize: 'vertical' }} /></div>
                <button type="submit" className="btn btn-primary">Submit Review ⭐</button>
              </form>
            )}
            {reviews.length === 0
              ? <div style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>No reviews yet. Be the first! ⭐</div>
              : reviews.map(r => (
                <div key={r._id} style={{ padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #00D4FF, #FF6B35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#000', fontSize: 14, flexShrink: 0 }}>{r.userName?.[0]?.toUpperCase()}</div>
                    <div>
                      <strong style={{ color: '#fff', fontSize: 14 }}>{r.userName}</strong>
                      {r.isVerifiedPurchase && <span style={{ background: 'rgba(16,185,129,0.2)', color: '#10B981', border: '1px solid #10B981', borderRadius: 20, padding: '1px 8px', fontSize: 10, fontWeight: 700, marginLeft: 8 }}>✓ Verified</span>}
                      <div style={{ color: '#FFD700', fontSize: 13 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                    </div>
                    <span style={{ color: '#475569', fontSize: 11, marginLeft: 'auto' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  {r.title && <strong style={{ color: '#CBD5E1', display: 'block', marginBottom: 5, fontSize: 14 }}>{r.title}</strong>}
                  <p style={{ color: '#94A3B8', fontSize: 13, lineHeight: 1.6 }}>{r.comment}</p>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
}
