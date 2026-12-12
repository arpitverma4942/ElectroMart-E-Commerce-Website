import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { Filter, SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = ['Mobiles', 'Laptops', 'TVs', 'Audio', 'Cameras', 'Tablets', 'Gaming', 'Accessories'];
const BRANDS = ['Apple', 'Samsung', 'Sony', 'Dell', 'Canon', 'Bose', 'LG', 'OnePlus'];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const sort = searchParams.get('sort') || '';
  const search = searchParams.get('search') || '';
  const page = Number(searchParams.get('page') || 1);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await productAPI.getAll({ category, brand, sort, search, page, minPrice, maxPrice });
        setProducts(res.data.products);
        setTotal(res.data.total);
        setPages(res.data.pages);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [category, brand, sort, search, page, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  return (
    <>
      <style>{`
        .products-layout { display: flex; gap: 24px; padding: 30px 16px; min-height: 80vh; }
        .products-sidebar {
          width: 240px; flex-shrink: 0; background: #111827; border: 1px solid rgba(0,212,255,0.15);
          border-radius: 12px; padding: 20px; height: fit-content; position: sticky; top: 140px;
        }
        .filter-toggle-btn {
          display: none; align-items: center; gap: 6px; padding: 8px 14px;
          background: rgba(0,212,255,0.1); border: 1px solid rgba(0,212,255,0.2);
          border-radius: 8px; color: #00D4FF; cursor: pointer; font-size: 13px; font-weight: 600;
        }
        @media (max-width: 768px) {
          .products-layout { flex-direction: column !important; padding: 16px 12px !important; gap: 16px !important; }
          .products-sidebar {
            display: none !important; width: 100% !important; position: static !important; box-sizing: border-box !important;
          }
          .products-sidebar.open {
            display: block !important;
          }
          .filter-toggle-btn {
            display: flex !important;
          }
        }
      `}</style>

      <div className="container products-layout">
        {/* Sidebar Filters */}
        <aside className={`products-sidebar ${showFilters ? 'open' : ''}`}>
          <div style={styles.filterHeader}>
            <h3 style={styles.filterTitle}><Filter size={18} /> Filters</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button style={styles.clearBtn} onClick={() => setSearchParams({})}>Clear All</button>
              <button style={{ background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', display: showFilters ? 'block' : 'none' }} onClick={() => setShowFilters(false)}>
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Category */}
          <div style={styles.filterSection}>
            <h4 style={styles.filterLabel}>Category</h4>
            {CATEGORIES.map(cat => (
              <label key={cat} style={styles.checkItem}>
                <input type="radio" name="category" checked={category === cat} onChange={() => updateParam('category', cat)} style={{ accentColor: '#00D4FF' }} />
                <span>{cat}</span>
              </label>
            ))}
          </div>

          {/* Brand */}
          <div style={styles.filterSection}>
            <h4 style={styles.filterLabel}>Brand</h4>
            {BRANDS.map(b => (
              <label key={b} style={styles.checkItem}>
                <input type="radio" name="brand" checked={brand === b} onChange={() => updateParam('brand', b)} style={{ accentColor: '#00D4FF' }} />
                <span>{b}</span>
              </label>
            ))}
          </div>

          {/* Price Range */}
          <div style={styles.filterSection}>
            <h4 style={styles.filterLabel}>Price Range</h4>
            <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
              <input type="number" placeholder="Min ₹" defaultValue={minPrice} onBlur={e => updateParam('minPrice', e.target.value)}
                style={styles.priceInput} />
              <input type="number" placeholder="Max ₹" defaultValue={maxPrice} onBlur={e => updateParam('maxPrice', e.target.value)}
                style={styles.priceInput} />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Toolbar */}
          <div style={styles.toolbar}>
            <div style={styles.resultText}>
              {search && <span style={{ color: '#94A3B8' }}>Results for "<strong style={{ color: '#00D4FF' }}>{search}</strong>" · </span>}
              <strong style={{ color: '#fff' }}>{total}</strong> <span style={{ color: '#64748B' }}>products found</span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button className="filter-toggle-btn" onClick={() => setShowFilters(!showFilters)}>
                <SlidersHorizontal size={16} /> {showFilters ? 'Hide Filters' : 'Filters'}
              </button>
              <select value={sort} onChange={e => updateParam('sort', e.target.value)} style={styles.sortSelect}>
                <option value="">Sort: Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Best Rated</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="loading-spinner">⚡ Loading products...</div>
          ) : products.length === 0 ? (
            <div style={styles.empty}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ color: '#F1F5F9', marginBottom: 8 }}>No products found</h3>
              <p style={{ color: '#64748B' }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <div className="grid-4">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div style={styles.pagination}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(pageNum => (
                    <button key={pageNum} onClick={() => updateParam('page', pageNum)}
                      style={{ ...styles.pageBtn, background: pageNum === page ? '#00D4FF' : 'rgba(0,212,255,0.1)', color: pageNum === page ? '#000' : '#00D4FF' }}>
                      {pageNum}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

const styles = {
  filterHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  filterTitle: { display: 'flex', alignItems: 'center', gap: 8, fontFamily: "'Orbitron', monospace", fontSize: 14, color: '#00D4FF' },
  clearBtn: { background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12 },
  filterSection: { borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16, marginTop: 16 },
  filterLabel: { fontSize: 12, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, fontFamily: "'Orbitron', sans-serif" },
  checkItem: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 14, color: '#CBD5E1' },
  priceInput: { width: '100%', padding: '8px 12px', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 6, color: '#fff', fontSize: 13, fontFamily: "'Exo 2', sans-serif", outline: 'none' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 },
  resultText: { fontSize: 14 },
  sortSelect: { padding: '8px 12px', background: '#1A2235', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 13, fontFamily: "'Exo 2', sans-serif", outline: 'none', cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '80px 0', color: '#94A3B8' },
  pagination: { display: 'flex', justifyContent: 'center', gap: 8, marginTop: 30 },
  pageBtn: { width: 36, height: 36, border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all 0.2s' }
};
