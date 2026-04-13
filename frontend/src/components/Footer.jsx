import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: '#0A0604', borderTop: '1px solid #2A1C14', paddingTop: '64px', paddingBottom: '32px', fontFamily: 'Manrope, sans-serif' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '48px', marginBottom: '48px' }}>

          {/* Brand */}
          <div>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem', color: '#C5832B', marginBottom: '12px' }}>PVS Bakers</h3>
            <p style={{ color: '#8B7D74', lineHeight: 1.7, fontSize: '0.9rem', marginBottom: '20px' }}>
              Freshly baked with love since 2005. Quality ingredients, authentic flavors, delivered to your door.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a key={i} href="#" style={{ width: '36px', height: '36px', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#C5832B'} onMouseLeave={e => e.currentTarget.style.borderColor = '#2A1C14'}>
                  <Icon size={16} color="#8B7D74" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#FDF8F5', fontSize: '0.95rem', fontWeight: 600, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Manrope, sans-serif' }}>Quick Links</h4>
            {[['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About Us'], ['/cart', 'Cart'], ['/auth', 'Login / Register']].map(([to, label]) => (
              <Link key={to} to={to} style={{ display: 'block', color: '#8B7D74', textDecoration: 'none', marginBottom: '10px', fontSize: '0.9rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#C5832B'} onMouseLeave={e => e.currentTarget.style.color = '#8B7D74'}>
                {label}
              </Link>
            ))}
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ color: '#FDF8F5', fontSize: '0.95rem', fontWeight: 600, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Manrope, sans-serif' }}>Our Menu</h4>
            {['Puffs & Snacks', 'Cakes', 'Baked Goods', 'Ice Creams', 'Cool Drinks'].map(cat => (
              <Link key={cat} to={`/menu?category=${cat.toLowerCase().replace(/\s&\s/g, '_').replace(/\s/g, '_')}`} style={{ display: 'block', color: '#8B7D74', textDecoration: 'none', marginBottom: '10px', fontSize: '0.9rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#C5832B'} onMouseLeave={e => e.currentTarget.style.color = '#8B7D74'}>
                {cat}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ color: '#FDF8F5', fontSize: '0.95rem', fontWeight: 600, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Manrope, sans-serif' }}>Contact Us</h4>
            {[
              [MapPin, '123 Bakery Street, Chennai, Tamil Nadu 600001'],
              [Phone, '+91 98765 43210'],
              [Mail, 'info@pvsbakers.com']
            ].map(([Icon, text], i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '14px', alignItems: 'flex-start' }}>
                <Icon size={16} color="#C5832B" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span style={{ color: '#8B7D74', fontSize: '0.875rem', lineHeight: 1.5 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #2A1C14', paddingTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ color: '#8B7D74', fontSize: '0.85rem' }}>© 2025 PVS Bakers. All rights reserved.</p>
          <p style={{ color: '#8B7D74', fontSize: '0.85rem' }}>Made with love in Chennai</p>
        </div>
      </div>
    </footer>
  );
}
