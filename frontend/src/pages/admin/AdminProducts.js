import { useEffect, useState, useRef } from 'react';
import { productAPI, uploadAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { AdminLayout } from './AdminDashboard';
import { Plus, Edit, Trash2, X, Save, Upload, Image, Loader } from 'lucide-react';

const EMPTY = { name: '', description: '', price: '', originalPrice: '', category: 'Mobiles', brand: '', images: [], stock: '', discount: '', isFeatured: false, isNewArrival: false };
const CATEGORIES = ['Mobiles', 'Laptops', 'TVs', 'Audio', 'Cameras', 'Tablets', 'Gaming', 'Accessories'];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);
  const fileInputRef = useRef();

  const load = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ page, limit: 10 });
      setProducts(res.data.products);
      setTotal(res.data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setPreviewUrls([]); setShowModal(true); };
  const openEdit = (p) => {
    setForm({ ...p, images: p.images || [] });
    setPreviewUrls(p.images || []);
    setEditId(p._id);
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Local preview
    const localPreviews = files.map(f => URL.createObjectURL(f));
    setPreviewUrls(prev => [...prev, ...localPreviews]);
    setUploading(true);

    try {
      toast.info(`☁️ Uploading ${files.length} image(s) to Cloudinary...`);
      let uploadedUrls = [];

      if (files.length === 1) {
        const res = await uploadAPI.uploadProductImage(files[0]);
        uploadedUrls = [res.data.url];
      } else {
        const res = await uploadAPI.uploadProductImages(files);
        uploadedUrls = res.data.images.map(img => img.url);
      }

      // Replace blob with Cloudinary URLs
      setPreviewUrls(prev => [...prev.filter(u => !u.startsWith('blob:')), ...uploadedUrls]);
      setForm(f => ({ ...f, images: [...(f.images || []), ...uploadedUrls] }));
      toast.success(`✅ ${uploadedUrls.length} image(s) uploaded to Cloudinary!`);
    } catch (err) {
      setPreviewUrls(prev => prev.filter(u => !u.startsWith('blob:')));
      toast.error('❌ Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.images || form.images.length === 0) {
      toast.error('Please upload at least one product image!'); return;
    }
    try {
      const data = { ...form, price: Number(form.price), originalPrice: Number(form.originalPrice) || undefined, stock: Number(form.stock), discount: Number(form.discount) || 0 };
      if (editId) { await productAPI.update(editId, data); toast.success('✅ Product updated!'); }
      else { await productAPI.create(data); toast.success('✅ Product created!'); }
      setShowModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await productAPI.delete(id); toast.success('Deleted!'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={styles.pageTitle}>Products ({total})</h1>
        <button onClick={openAdd} className="btn btn-primary"><Plus size={16} /> Add Product</button>
      </div>

      {loading ? <div className="loading-spinner">⚡ Loading...</div> : (
        <div className="admin-table-container">
          <div style={{ ...styles.table, minWidth: 680 }}>
            <div style={styles.tableHeader}>
              <span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span>Status</span><span>Actions</span>
            </div>
            {products.map(p => (
              <div key={p._id} style={styles.tableRow}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={p.images?.[0]} alt={p.name} style={styles.thumb}
                    onError={e => e.target.src = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=50'} />
                  <div>
                    <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>{p.name.slice(0, 28)}</div>
                    <div style={{ color: '#64748B', fontSize: 11 }}>{p.brand}</div>
                  </div>
                </div>
                <span style={{ color: '#94A3B8', fontSize: 13 }}>{p.category}</span>
                <span style={{ color: '#FFD700', fontWeight: 700, fontFamily: "'Orbitron', monospace", fontSize: 13 }}>₹{p.price?.toLocaleString('en-IN')}</span>
                <span style={{ color: p.stock < 5 ? '#EF4444' : '#10B981', fontWeight: 700 }}>{p.stock}</span>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {p.isFeatured && <span style={{ ...styles.chip, background: 'rgba(255,215,0,0.2)', color: '#FFD700' }}>⭐</span>}
                  {p.isNewArrival && <span style={{ ...styles.chip, background: 'rgba(16,185,129,0.2)', color: '#10B981' }}>🆕</span>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => openEdit(p)} style={styles.editBtn}><Edit size={14} /></button>
                  <button onClick={() => handleDelete(p._id, p.name)} style={styles.deleteBtn}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        {Array.from({ length: Math.ceil(total / 10) }, (_, i) => i + 1).map(p => (
          <button key={p} onClick={() => setPage(p)}
            style={{ width: 32, height: 32, border: 'none', borderRadius: 6, background: p === page ? '#00D4FF' : 'rgba(0,212,255,0.1)', color: p === page ? '#000' : '#00D4FF', cursor: 'pointer', fontWeight: 700 }}>
            {p}
          </button>
        ))}
      </div>

      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editId ? '✏️ Edit Product' : '➕ Add Product'}</h3>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} style={{ overflow: 'auto', maxHeight: '74vh', paddingRight: 4 }}>

              {/* Cloudinary Upload Box */}
              <div style={styles.uploadBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ color: '#00D4FF', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Image size={16} /> Product Images <span style={{ background: 'rgba(0,212,255,0.2)', borderRadius: 20, padding: '1px 8px', fontSize: 11 }}>☁️ Cloudinary</span>
                  </span>
                  <span style={{ fontSize: 11, color: '#64748B' }}>{form.images?.length || 0} / 5</span>
                </div>

                {previewUrls.length > 0 && (
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                    {previewUrls.map((url, i) => (
                      <div key={i} style={{ position: 'relative', width: 76, height: 76 }}>
                        <img src={url} alt="" style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 8, border: '2px solid rgba(0,212,255,0.4)' }} />
                        {url.startsWith('blob:')
                          ? <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00D4FF' }}><Loader size={16} /></div>
                          : <button type="button" onClick={() => removeImage(i)} style={{ position: 'absolute', top: -6, right: -6, background: '#EF4444', border: 'none', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontSize: 10 }}><X size={10} /></button>
                        }
                        {i === 0 && <span style={{ position: 'absolute', bottom: 2, left: 2, background: '#00D4FF', color: '#000', fontSize: 8, fontWeight: 800, padding: '1px 4px', borderRadius: 3 }}>MAIN</span>}
                      </div>
                    ))}
                  </div>
                )}

                {(form.images?.length || 0) < 5 && (
                  <>
                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: 'none' }} id="imgUpload" />
                    <label htmlFor="imgUpload" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '11px', background: uploading ? 'rgba(0,212,255,0.05)' : 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 8, color: '#00D4FF', fontSize: 14, fontWeight: 600, cursor: uploading ? 'not-allowed' : 'pointer', opacity: uploading ? 0.7 : 1 }}>
                      {uploading ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</> : <><Upload size={16} /> Click to Upload Images</>}
                    </label>
                    <div style={{ fontSize: 11, color: '#475569', marginTop: 5 }}>JPG, PNG, WEBP • Max 5MB • Auto-optimized by Cloudinary ☁️</div>
                  </>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                <div className="form-group"><label>Product Name*</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. iPhone 15 Pro" /></div>
                <div className="form-group"><label>Brand*</label><input required value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="e.g. Apple" /></div>
                <div className="form-group"><label>Category*</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Price (₹)*</label><input type="number" required value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="99999" /></div>
                <div className="form-group"><label>Original Price (₹)</label><input type="number" value={form.originalPrice} onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))} placeholder="For discount display" /></div>
                <div className="form-group"><label>Stock*</label><input type="number" required value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="e.g. 50" /></div>
              </div>

              <div className="form-group"><label>Description*</label>
                <textarea rows="3" required value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} placeholder="Product description..." />
              </div>

              <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94A3B8', cursor: 'pointer', fontSize: 14 }}>
                  <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} style={{ accentColor: '#00D4FF' }} /> ⭐ Featured
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94A3B8', cursor: 'pointer', fontSize: 14 }}>
                  <input type="checkbox" checked={form.isNewArrival} onChange={e => setForm(f => ({ ...f, isNewArrival: e.target.checked }))} style={{ accentColor: '#10B981' }} /> 🆕 New Arrival
                </label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 13 }} disabled={uploading}>
                <Save size={16} /> {editId ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AdminLayout>
  );
}

const styles = {
  pageTitle: { fontFamily: "'Orbitron', monospace", color: '#00D4FF', fontSize: 20 },
  table: { background: '#111827', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 0.5fr 0.8fr 0.8fr', gap: 12, padding: '12px 16px', background: '#0D1117', color: '#64748B', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 0.5fr 0.8fr 0.8fr', gap: 12, padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', alignItems: 'center' },
  thumb: { width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: '#1A2235', flexShrink: 0 },
  chip: { padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 },
  editBtn: { padding: 8, background: 'rgba(0,212,255,0.15)', border: 'none', borderRadius: 6, color: '#00D4FF', cursor: 'pointer' },
  deleteBtn: { padding: 8, background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 6, color: '#EF4444', cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { background: '#111827', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 16, padding: 28, width: '100%', maxWidth: 720, maxHeight: '92vh' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: "'Orbitron', monospace", color: '#00D4FF', fontSize: 17 },
  closeBtn: { background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' },
  uploadBox: { background: 'rgba(0,212,255,0.05)', border: '2px dashed rgba(0,212,255,0.3)', borderRadius: 12, padding: 16, marginBottom: 20 },
};
