import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Zap } from 'lucide-react';
import { useCart } from '../context/AppContext';
import { toast } from 'react-toastify';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : product.discount || 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`${product.name} added to cart! 🛒`);
  };

  return (
    <Link to={`/products/${product._id}`} style={styles.card}>
      {/* Badges */}
      <div style={styles.badges}>
        {product.isNewArrival && <span style={{ ...styles.badge, background: '#10B981', color: '#000' }}>NEW</span>}
        {discount > 0 && <span style={{ ...styles.badge, background: '#FF6B35', color: '#fff' }}>-{discount}%</span>}
        {product.isFeatured && <span style={{ ...styles.badge, background: '#FFD700', color: '#000' }}>⭐ TOP</span>}
      </div>

      {/* Image */}
      <div style={styles.imgContainer}>
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300'}
          alt={product.name}
          style={styles.img}
          onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300'}
        />
        <div style={styles.imgOverlay} />
      </div>

      {/* Info */}
      <div style={styles.info}>
        <div style={styles.brand}>{product.brand}</div>
        <h3 style={styles.name}>{product.name}</h3>

        {/* Rating */}
        <div style={styles.ratingRow}>
          <div style={styles.stars}>
            {'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}
          </div>
          <span style={styles.ratingCount}>({product.numReviews || 0})</span>
        </div>

        {/* Price */}
        <div style={styles.priceRow}>
          <span style={styles.price}>₹{product.price?.toLocaleString('en-IN')}</span>
          {product.originalPrice && (
            <span style={styles.originalPrice}>₹{product.originalPrice?.toLocaleString('en-IN')}</span>
          )}
        </div>

        {/* Stock */}
        <div style={styles.stock}>
          {product.stock > 0
            ? <span style={{ color: '#10B981', fontSize: 12 }}>✓ In Stock ({product.stock})</span>
            : <span style={{ color: '#EF4444', fontSize: 12 }}>✗ Out of Stock</span>
          }
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          style={{ ...styles.addBtn, opacity: product.stock === 0 ? 0.5 : 1 }}
        >
          <ShoppingCart size={16} />
          Add to Cart
        </button>
      </div>
    </Link>
  );
}

const styles = {
  card: { display: 'block', background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, overflow: 'hidden', textDecoration: 'none', color: 'inherit', transition: 'all 0.3s ease', cursor: 'pointer', position: 'relative' },
  badges: { position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4, zIndex: 2 },
  badge: { padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 800, letterSpacing: 0.5 },
  imgContainer: { position: 'relative', height: 200, overflow: 'hidden', background: '#1A2235' },
  img: { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' },
  imgOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(to top, #111827 0%, transparent 60%)' },
  info: { padding: '14px 16px 16px' },
  brand: { fontSize: 11, color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  name: { fontSize: 15, fontWeight: 600, color: '#F1F5F9', marginBottom: 8, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  ratingRow: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 },
  stars: { color: '#FFD700', fontSize: 14 },
  ratingCount: { fontSize: 11, color: '#64748B' },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap', marginBottom: 6 },
  price: { fontSize: 17, fontWeight: 700, color: '#FFD700', fontFamily: "'Orbitron', monospace", whiteSpace: 'nowrap' },
  originalPrice: { fontSize: 12, color: '#64748B', textDecoration: 'line-through', whiteSpace: 'nowrap' },
  stock: { marginBottom: 12 },
  addBtn: { width: '100%', padding: '10px', background: 'linear-gradient(135deg, #00D4FF, #0099BB)', border: 'none', borderRadius: 8, color: '#000', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: "'Exo 2', sans-serif", transition: 'all 0.2s' }
};
