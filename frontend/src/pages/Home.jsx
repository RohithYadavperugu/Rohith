import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Marquee from 'react-fast-marquee';
import { ChevronRight, Star, Flame, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CATEGORIES = [
  { id: 'puffs_snacks', name: 'Puffs & Snacks', img: 'https://images.unsplash.com/photo-1551529563-9dd66d188764?w=500&q=80' },
  { id: 'cakes', name: 'Cakes', img: 'https://images.unsplash.com/photo-1655411880489-2f0d18785863?w=500&q=80' },
  { id: 'baked_goods', name: 'Baked Goods', img: 'https://images.unsplash.com/photo-1628809643534-b3d1faffe8d2?w=500&q=80' },
  { id: 'ice_creams', name: 'Ice Creams', img: 'https://images.unsplash.com/photo-1707553851664-5985b32734c0?w=500&q=80' },
  { id: 'cool_drinks', name: 'Cool Drinks', img: 'https://images.unsplash.com/photo-1690921822670-5929218ab41d?w=500&q=80' },
];

const MARQUEE_ITEMS = ['Freshly Baked', 'Golden Puffs', 'Celebration Cakes', 'Premium Ice Creams', 'Artisan Breads', 'Cool Refreshments', 'Daily Specials', 'Since 2005'];

export default function Home() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [f, b, n] = await Promise.all([
          axios.get(`${API}/products?featured=true&limit=4`),
          axios.get(`${API}/products?best_seller=true&limit=6`),
          axios.get(`${API}/products?new_arrival=true&limit=4`),
        ]);
        setFeatured(f.data.products);
        setBestSellers(b.data.products);
        setNewArrivals(n.data.products);
      } catch (e) { console.error(e); }
    };
    fetch();
  }, []);

  return (
    <div style={{ background: '#0A0604' }}>
      {/* Hero Section */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }} data-testid="hero-section">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(https://images.unsplash.com/photo-1721324186594-9807423c4d95?w=1920&q=85)`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.4)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,6,4,0.85) 0%, rgba(10,6,4,0.4) 50%, rgba(10,6,4,0.2) 100%)' }} />
        <div style={{ position: 'relative', maxWidth: '1280px', margin: '0 auto', padding: '0 24px', paddingTop: '64px' }}>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: '20px', opacity: 0, animation: 'fadeInUp 0.6s ease 0.2s forwards' }}>
            Authentic Bakery — Chennai Since 2005
          </p>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(3rem, 8vw, 5.5rem)', fontWeight: 700, color: '#FDF8F5', lineHeight: 1.1, marginBottom: '20px', maxWidth: '700px', opacity: 0, animation: 'fadeInUp 0.6s ease 0.35s forwards' }}>
            Every Bite Tells a<br /><span style={{ color: '#C5832B' }}>Golden Story</span>
          </h1>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '1.1rem', color: '#D1C7C0', maxWidth: '500px', lineHeight: 1.7, marginBottom: '36px', opacity: 0, animation: 'fadeInUp 0.6s ease 0.5s forwards' }}>
            Freshly baked puffs, celebration cakes, artisan breads and chilled delights — delivered with love to your doorstep.
          </p>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', opacity: 0, animation: 'fadeInUp 0.6s ease 0.65s forwards' }}>
            <button onClick={() => navigate('/menu')} style={{ background: '#C5832B', color: '#FDF8F5', padding: '14px 32px', borderRadius: '32px', border: 'none', cursor: 'pointer', fontSize: '1rem', fontFamily: 'Manrope, sans-serif', fontWeight: 600, transition: 'background 0.2s, transform 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#D49A47'; e.currentTarget.style.transform = 'scale(1.03)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#C5832B'; e.currentTarget.style.transform = 'scale(1)'; }}
              data-testid="hero-order-now">
              Order Now
            </button>
            <button onClick={() => navigate('/about')} style={{ background: 'transparent', color: '#FDF8F5', padding: '14px 32px', borderRadius: '32px', border: '1px solid rgba(253,248,245,0.4)', cursor: 'pointer', fontSize: '1rem', fontFamily: 'Manrope, sans-serif', fontWeight: 500, transition: 'border-color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#C5832B'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(253,248,245,0.4)'}
              data-testid="hero-our-story">
              Our Story
            </button>
          </div>
        </div>
      </section>

      {/* Marquee Ribbon */}
      <div style={{ background: '#140D0A', borderTop: '1px solid #2A1C14', borderBottom: '1px solid #2A1C14', padding: '14px 0' }}>
        <Marquee speed={40} gradient={false}>
          {MARQUEE_ITEMS.map((item, i) => (
            <span key={i} style={{ fontFamily: 'Playfair Display, serif', color: '#D1C7C0', fontSize: '0.95rem', marginRight: '60px', letterSpacing: '0.05em' }}>
              <span style={{ color: '#C5832B', marginRight: '12px' }}>★</span>{item}
            </span>
          ))}
        </Marquee>
      </div>

      {/* Categories */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px 60px' }} data-testid="categories-section">
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '12px' }}>Explore</p>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 2.8rem)', color: '#FDF8F5', margin: 0 }}>Our Categories</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
          {CATEGORIES.map(cat => (
            <div key={cat.id} onClick={() => navigate(`/menu?category=${cat.id}`)} style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', aspectRatio: '3/4', transition: 'transform 0.3s ease' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-6px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              data-testid={`category-${cat.id}`}>
              <img src={cat.img} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.08)'}
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                onError={e => { e.target.style.background = '#1C130E'; }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,6,4,0.9) 0%, rgba(10,6,4,0.2) 60%)' }} />
              <div style={{ position: 'absolute', bottom: '16px', left: '16px', right: '16px' }}>
                <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1rem', margin: 0 }}>{cat.name}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '20px 24px 80px' }} data-testid="featured-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
            <div>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px' }}>Chef's Pick</p>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', color: '#FDF8F5', margin: 0 }}>Featured Items</h2>
            </div>
            <button onClick={() => navigate('/menu')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#C5832B', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem', fontWeight: 600 }}>
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
            {featured.map(p => <ProductCard key={p._id} product={p} onClick={() => navigate('/menu')} />)}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section style={{ background: '#0D0906', padding: '80px 0' }} data-testid="bestsellers-section">
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
              <Flame size={24} color="#C5832B" />
              <div>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '4px' }}>Most Loved</p>
                <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', color: '#FDF8F5', margin: 0 }}>Best Sellers</h2>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
              {bestSellers.map(p => <ProductCard key={p._id} product={p} onClick={() => navigate('/menu')} />)}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px' }} data-testid="new-arrivals-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <Sparkles size={24} color="#C5832B" />
            <div>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '4px' }}>Just Arrived</p>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', color: '#FDF8F5', margin: 0 }}>New Arrivals</h2>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
            {newArrivals.map(p => <ProductCard key={p._id} product={p} onClick={() => navigate('/menu')} />)}
          </div>
        </section>
      )}

      {/* About Snippet */}
      <section style={{ background: '#140D0A', borderTop: '1px solid #2A1C14', borderBottom: '1px solid #2A1C14' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px', alignItems: 'center' }}>
          <div>
            <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Our Story</p>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 2.8rem)', color: '#FDF8F5', marginBottom: '20px' }}>Baking Dreams Since 2005</h2>
            <p style={{ fontFamily: 'Manrope, sans-serif', color: '#D1C7C0', lineHeight: 1.8, marginBottom: '28px' }}>
              PVS Bakers was born out of a passion for authentic flavors and the joy of sharing freshly baked goods with the community of Chennai. Every product we make is crafted with love, using premium ingredients sourced locally.
            </p>
            <button onClick={() => navigate('/about')} style={{ background: 'none', border: '1px solid #C5832B', color: '#C5832B', padding: '12px 28px', borderRadius: '28px', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#C5832B'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#C5832B'; }}>
              Read Our Story <ChevronRight size={16} />
            </button>
          </div>
          <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', aspectRatio: '4/3' }}>
            <img src="https://images.unsplash.com/photo-1650134973700-6657a2f6ac4b?w=800&q=85" alt="PVS Bakers" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.style.background = '#1C130E'; }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(197,131,43,0.15) 0%, transparent 60%)' }} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '32px', textAlign: 'center' }}>
          {[['20+', 'Years of Baking'], ['50+', 'Menu Items'], ['10K+', 'Happy Customers'], ['100%', 'Fresh Daily']].map(([num, label]) => (
            <div key={label}>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.5rem', fontWeight: 700, color: '#C5832B', marginBottom: '8px' }}>{num}</div>
              <div style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem', color: '#8B7D74' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
