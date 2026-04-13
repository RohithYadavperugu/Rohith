import { useState } from 'react';
import { Star, Plus, Check } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

export default function ProductCard({ product, onClick }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!product.is_available) return;
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      onClick={() => onClick && onClick(product)}
      style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.5)'; e.currentTarget.style.borderColor = '#3A2A1C'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#2A1C14'; }}
      data-testid={`product-card-${product._id}`}
    >
      <div style={{ position: 'relative', paddingTop: '70%', overflow: 'hidden', background: '#1C130E' }}>
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400'}
          alt={product.name}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400'; }}
        />
        <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {product.is_best_seller && <span style={{ background: '#C5832B', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Manrope, sans-serif' }}>Best Seller</span>}
          {product.is_new_arrival && <span style={{ background: '#8A3A19', color: '#fff', fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Manrope, sans-serif' }}>New</span>}
          {!product.is_available && <span style={{ background: 'rgba(10,6,4,0.85)', color: '#8B7D74', fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '10px', fontFamily: 'Manrope, sans-serif' }}>Coming Soon</span>}
        </div>
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1rem', fontWeight: 600, color: '#FDF8F5', margin: '0 0 6px', lineHeight: 1.3 }} className="line-clamp-1">{product.name}</h3>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.78rem', color: '#8B7D74', margin: '0 0 10px', lineHeight: 1.5 }} className="line-clamp-2">{product.description}</p>

        {product.rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '12px' }}>
            {[1, 2, 3, 4, 5].map(s => <Star key={s} size={11} fill={s <= Math.round(product.rating) ? '#C5832B' : 'none'} color={s <= Math.round(product.rating) ? '#C5832B' : '#3A2A1C'} />)}
            <span style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.72rem', color: '#8B7D74', marginLeft: '4px' }}>{product.rating} ({product.reviews_count})</span>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: 700, color: '#C5832B' }}>₹{product.price}</span>
          {product.is_available ? (
            <button
              onClick={handleAdd}
              style={{ background: added ? 'rgba(61,90,64,0.3)' : '#1C130E', border: `1px solid ${added ? '#3D5A40' : '#C5832B'}`, color: added ? '#6DBF7E' : '#C5832B', borderRadius: '8px', padding: '6px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontFamily: 'Manrope, sans-serif', fontWeight: 600, transition: 'all 0.2s ease' }}
              data-testid={`add-to-cart-${product._id}`}
            >
              {added ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}
            </button>
          ) : (
            <span style={{ fontSize: '0.75rem', color: '#8B7D74', fontFamily: 'Manrope, sans-serif' }}>Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}
