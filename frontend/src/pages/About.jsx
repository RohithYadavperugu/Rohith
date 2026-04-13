import { MapPin, Phone, Mail, Clock, Heart, Award, Users } from 'lucide-react';

export default function About() {
  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', fontFamily: 'Manrope, sans-serif' }}>

      {/* Hero */}
      <section style={{ position: 'relative', height: '60vh', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(https://images.unsplash.com/photo-1650134973700-6657a2f6ac4b?w=1920&q=85)`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.35)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,6,4,0.9), rgba(10,6,4,0.4))' }} />
        <div style={{ position: 'relative', maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <p style={{ fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: '16px' }}>Our Story</p>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: '#FDF8F5', lineHeight: 1.1, marginBottom: '20px' }}>
            Baking Dreams<br /><span style={{ color: '#C5832B' }}>Since 2005</span>
          </h1>
          <p style={{ color: '#D1C7C0', maxWidth: '480px', lineHeight: 1.7 }}>
            A legacy of authentic flavors, premium ingredients, and the warmth of homemade baking.
          </p>
        </div>
      </section>

      {/* Story */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '60px', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '0.8rem', color: '#C5832B', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Our Journey</p>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#FDF8F5', marginBottom: '20px' }}>From a Small Kitchen to Chennai's Heart</h2>
            <p style={{ color: '#D1C7C0', lineHeight: 1.8, marginBottom: '20px' }}>
              PVS Bakers was founded in 2005 by P.V. Sundar with a simple dream — to bring the comfort of freshly baked goods to every household in Chennai. Starting from a tiny kitchen with just a few recipes and a borrowed oven, we have grown into a beloved bakery serving thousands of customers every day.
            </p>
            <p style={{ color: '#8B7D74', lineHeight: 1.8 }}>
              Our founder believed that good food brings people together. Today, that belief lives in every puff, every cake, and every loaf we bake. We source the finest local ingredients and craft each item with the same care and love as that first day in 2005.
            </p>
          </div>
          <div style={{ borderRadius: '24px', overflow: 'hidden', aspectRatio: '4/3' }}>
            <img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=85" alt="PVS Bakers Story" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {/* Values */}
      <section style={{ background: '#140D0A', borderTop: '1px solid #2A1C14', borderBottom: '1px solid #2A1C14', padding: '80px 24px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#FDF8F5' }}>Our Core Values</h2>
        </div>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px' }}>
          {[
            [Heart, 'Made with Love', 'Every product is crafted with genuine care, following traditional recipes passed down through generations.'],
            [Award, 'Premium Quality', 'We use only the finest ingredients — sourced locally, free from artificial preservatives.'],
            [Users, 'Community First', 'We are more than a bakery; we are part of your celebrations, your mornings, your memories.'],
            [Clock, 'Fresh Daily', 'We bake fresh every single day. No day-old products, no shortcuts — just freshness guaranteed.'],
          ].map(([Icon, title, desc]) => (
            <div key={title} style={{ background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '16px', padding: '28px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', background: 'rgba(197,131,43,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Icon size={24} color="#C5832B" />
              </div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.1rem', marginBottom: '12px' }}>{title}</h3>
              <p style={{ color: '#8B7D74', lineHeight: 1.7, fontSize: '0.875rem' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#FDF8F5' }}>Visit Us</h2>
          <p style={{ color: '#8B7D74', marginTop: '12px' }}>We'd love to see you in person</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
          {[
            [MapPin, 'Location', '123 Bakery Street\nAnna Nagar, Chennai\nTamil Nadu 600040'],
            [Phone, 'Phone', '+91 98765 43210\n+91 98765 43211'],
            [Mail, 'Email', 'info@pvsbakers.com\norders@pvsbakers.com'],
            [Clock, 'Opening Hours', 'Mon–Sat: 7:00 AM – 9:00 PM\nSunday: 8:00 AM – 8:00 PM'],
          ].map(([Icon, title, text]) => (
            <div key={title} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '28px' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(197,131,43,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Icon size={20} color="#C5832B" />
              </div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1rem', marginBottom: '10px' }}>{title}</h3>
              <p style={{ color: '#8B7D74', lineHeight: 1.7, fontSize: '0.875rem', whiteSpace: 'pre-line' }}>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
