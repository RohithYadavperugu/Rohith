import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CATS = [
  { id: '', name: 'All', img: null },
  { id: 'puffs_snacks', name: 'Puffs & Snacks' },
  { id: 'cakes', name: 'Cakes' },
  { id: 'baked_goods', name: 'Baked Goods' },
  { id: 'ice_creams', name: 'Ice Creams' },
  { id: 'cool_drinks', name: 'Cool Drinks' },
];

const SORTS = [
  { value: 'name', label: 'Name A-Z' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('name');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [page, setPage] = useState(1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sort, page, limit: 12 });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (maxPrice < 1000) params.set('max_price', maxPrice);
      const { data } = await axios.get(`${API}/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, category, sort, maxPrice, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
    if (cat) setSearchParams({ category: cat });
    else setSearchParams({});
  };

  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px' }}>
      {/* Header */}
      <div style={{ background: '#140D0A', borderBottom: '1px solid #2A1C14', padding: '40px 24px 32px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#FDF8F5', marginBottom: '8px' }}>Our Menu</h1>
          <p style={{ fontFamily: 'Manrope, sans-serif', color: '#8B7D74', marginBottom: '28px' }}>
            {total} items crafted with love
          </p>

          {/* Search */}
          <div style={{ position: 'relative', maxWidth: '480px' }}>
            <Search size={18} color="#8B7D74" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search puffs, cakes, breads..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              style={{ width: '100%', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '12px', padding: '12px 14px 12px 44px', color: '#FDF8F5', fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#C5832B'}
              onBlur={e => e.target.style.borderColor = '#2A1C14'}
              data-testid="menu-search"
            />
            {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} color="#8B7D74" /></button>}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
        {/* Category tabs */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '24px' }} className="scrollbar-hide" data-testid="category-tabs">
          {CATS.map(cat => (
            <button key={cat.id} onClick={() => handleCategoryChange(cat.id)} style={{ flexShrink: 0, background: category === cat.id ? '#C5832B' : '#1C130E', color: category === cat.id ? '#fff' : '#D1C7C0', border: `1px solid ${category === cat.id ? '#C5832B' : '#2A1C14'}`, borderRadius: '24px', padding: '8px 20px', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.875rem', fontWeight: 500, transition: 'all 0.2s', whiteSpace: 'nowrap' }}
              data-testid={`cat-btn-${cat.id || 'all'}`}>
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={16} color="#8B7D74" />
            <span style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', color: '#8B7D74' }}>Sort:</span>
            <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} style={{ background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '8px', padding: '6px 12px', color: '#FDF8F5', fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', cursor: 'pointer', outline: 'none' }} data-testid="sort-select">
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', color: '#8B7D74' }}>Max Price: ₹{maxPrice}</span>
            <input type="range" min={10} max={1000} step={10} value={maxPrice} onChange={e => { setMaxPrice(Number(e.target.value)); setPage(1); }} style={{ accentColor: '#C5832B', width: '120px' }} data-testid="price-range" />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '24px' }}>
            {Array(8).fill(0).map((_, i) => (
              <div key={i} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', height: '320px', animation: 'pulse 1.5s ease infinite' }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#2A1C14', marginBottom: '16px' }}>No items found</div>
            <p style={{ fontFamily: 'Manrope, sans-serif', color: '#8B7D74' }}>Try a different search or category</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '24px' }} data-testid="products-grid">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {/* Pagination */}
        {total > 12 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '48px' }}>
            {Array(Math.ceil(total / 12)).fill(0).map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)} style={{ width: '36px', height: '36px', background: page === i + 1 ? '#C5832B' : '#1C130E', border: `1px solid ${page === i + 1 ? '#C5832B' : '#2A1C14'}`, borderRadius: '8px', color: '#FDF8F5', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.875rem' }}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
