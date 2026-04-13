import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, ToggleLeft, ToggleRight } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const CATS = ['puffs_snacks', 'cakes', 'baked_goods', 'ice_creams', 'cool_drinks'];
const CAT_LABELS = { puffs_snacks: 'Puffs & Snacks', cakes: 'Cakes', baked_goods: 'Baked Goods', ice_creams: 'Ice Creams', cool_drinks: 'Cool Drinks' };

const EMPTY = { name: '', description: '', price: '', category: 'puffs_snacks', image_url: '', stock: '', is_available: true, is_featured: false, is_best_seller: false, is_new_arrival: false };

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('');
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: 50 });
    if (filterCat) params.set('category', filterCat);
    if (search) params.set('search', search);
    const { data } = await axios.get(`${API}/products?${params}`, { withCredentials: true });
    setProducts(data.products);
    setTotal(data.total);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [filterCat, search]);

  const openAdd = () => { setForm(EMPTY); setEditItem(null); setModalOpen(true); };
  const openEdit = (p) => { setForm({ ...p, price: String(p.price), stock: String(p.stock) }); setEditItem(p); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) };
      if (editItem) {
        await axios.put(`${API}/products/${editItem._id}`, payload, { withCredentials: true });
      } else {
        await axios.post(`${API}/products`, payload, { withCredentials: true });
      }
      setModalOpen(false);
      fetchProducts();
    } catch (e) { alert(e.response?.data?.detail || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await axios.delete(`${API}/products/${id}`, { withCredentials: true });
    fetchProducts();
  };

  const toggleAvail = async (p) => {
    await axios.put(`${API}/products/${p._id}`, { is_available: !p.is_available }, { withCredentials: true });
    fetchProducts();
  };

  const field = (key, label, type = 'text', opts = {}) => (
    <div>
      <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>{label}</label>
      <input type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: type === 'checkbox' ? e.target.checked : e.target.value }))} {...opts}
        style={{ width: '100%', background: '#0A0604', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 12px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none' }) }}
        onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'}
        data-testid={`product-form-${key}`} />
    </div>
  );

  return (
    <div style={{ padding: '32px' }} data-testid="admin-inventory">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '2rem', marginBottom: '4px' }}>Inventory</h1>
          <p style={{ ...s({ color: '#8B7D74' }) }}>{total} products</p>
        </div>
        <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#C5832B', color: '#fff', padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600 }) }} data-testid="add-product-btn">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '10px', padding: '9px 14px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none', minWidth: '200px' }) }}
          onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'}
          data-testid="inventory-search" />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '10px', padding: '9px 14px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none' }) }}
          data-testid="inventory-category-filter">
          <option value="">All Categories</option>
          {CATS.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? <p style={{ ...s({ color: '#8B7D74' }) }}>Loading...</p> : (
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', ...s({ fontSize: '0.875rem' }) }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #2A1C14', background: '#1C130E' }}>
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', ...s({ color: '#8B7D74', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }) }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p._id} style={{ borderBottom: i < products.length - 1 ? '1px solid #2A1C14' : 'none' }} data-testid={`product-row-${p._id}`}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={p.image_url} alt={p.name} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=100'; }} />
                        <div>
                          <div style={{ ...s({ color: '#FDF8F5', fontWeight: 500 }) }}>{p.name}</div>
                          <div style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem' }) }}>
                            {p.is_best_seller && <span style={{ marginRight: '6px', color: '#C5832B' }}>Best Seller</span>}
                            {p.is_new_arrival && <span style={{ color: '#8A3A19' }}>New</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', ...s({ color: '#D1C7C0' }) }}>{CAT_LABELS[p.category]}</td>
                    <td style={{ padding: '12px 16px', fontFamily: 'Playfair Display, serif', color: '#C5832B', fontWeight: 700 }}>₹{p.price}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ ...s({ color: p.stock <= 5 ? '#e07070' : p.stock <= 10 ? '#C5832B' : '#6DBF7E', fontWeight: 600 }) }}>{p.stock}</span>
                      {p.stock <= 5 && <span style={{ marginLeft: '6px', ...s({ color: '#e07070', fontSize: '0.75rem' }) }}>Low!</span>}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => toggleAvail(p)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', ...s({ color: p.is_available ? '#6DBF7E' : '#8B7D74', fontSize: '0.8rem' }) }}
                        data-testid={`toggle-avail-${p._id}`}>
                        {p.is_available ? <ToggleRight size={20} color="#6DBF7E" /> : <ToggleLeft size={20} color="#8B7D74" />}
                        {p.is_available ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => openEdit(p)} style={{ width: '32px', height: '32px', background: 'rgba(197,131,43,0.1)', border: '1px solid rgba(197,131,43,0.3)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-testid={`edit-${p._id}`}>
                          <Edit2 size={14} color="#C5832B" />
                        </button>
                        <button onClick={() => handleDelete(p._id)} style={{ width: '32px', height: '32px', background: 'rgba(122,43,43,0.1)', border: '1px solid rgba(122,43,43,0.3)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-testid={`delete-${p._id}`}>
                          <Trash2 size={14} color="#e07070" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '24px' }} data-testid="product-modal">
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setModalOpen(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#8B7D74" /></button>
            <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '24px' }}>{editItem ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}>{field('name', 'Product Name *', 'text', { required: true })}</div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>Description *</label>
                  <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} required style={{ width: '100%', background: '#0A0604', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 12px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none', resize: 'vertical' }) }}
                    onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'} data-testid="product-form-description" />
                </div>
                {field('price', 'Price (₹) *', 'number', { required: true, min: 0, step: 0.5 })}
                {field('stock', 'Stock *', 'number', { required: true, min: 0 })}
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>Category *</label>
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ width: '100%', background: '#0A0604', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 12px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none' }) }}
                    onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'} data-testid="product-form-category">
                    {CATS.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2' }}>{field('image_url', 'Image URL', 'url')}</div>
                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  {[['is_available', 'Available'], ['is_featured', 'Featured'], ['is_best_seller', 'Best Seller'], ['is_new_arrival', 'New Arrival']].map(([key, label]) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', ...s({ color: '#D1C7C0', fontSize: '0.875rem' }) }}>
                      <input type="checkbox" checked={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.checked }))} style={{ accentColor: '#C5832B', width: '16px', height: '16px' }} data-testid={`product-form-${key}`} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" disabled={saving} style={{ flex: 1, background: '#C5832B', color: '#fff', padding: '12px', borderRadius: '10px', border: 'none', cursor: saving ? 'not-allowed' : 'pointer', ...s({ fontWeight: 600 }) }} data-testid="save-product-btn">
                  {saving ? 'Saving...' : editItem ? 'Update Product' : 'Add Product'}
                </button>
                <button type="button" onClick={() => setModalOpen(false)} style={{ padding: '12px 20px', background: 'none', border: '1px solid #2A1C14', borderRadius: '10px', color: '#8B7D74', cursor: 'pointer', ...s({}) }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
