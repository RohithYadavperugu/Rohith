import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, ChevronDown, LogOut, Package, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: scrolled ? 'rgba(10,6,4,0.95)' : 'rgba(10,6,4,0.75)', backdropFilter: 'blur(20px)', borderBottom: `1px solid ${scrolled ? '#2A1C14' : 'transparent'}`, transition: 'all 0.3s ease' }} data-testid="navbar">
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>

        <Link to="/" style={{ textDecoration: 'none' }} data-testid="navbar-logo">
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 700, color: '#C5832B', letterSpacing: '-0.02em' }}>PVS Bakers</span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hidden md:flex">
          {[['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About']].map(([to, label]) => (
            <Link key={to} to={to} style={{ textDecoration: 'none', color: isActive(to) ? '#C5832B' : '#D1C7C0', fontSize: '0.9rem', fontFamily: 'Manrope, sans-serif', fontWeight: 500, transition: 'color 0.2s', borderBottom: isActive(to) ? '1px solid #C5832B' : 'none', paddingBottom: '2px' }}
              onMouseEnter={e => e.currentTarget.style.color = '#C5832B'} onMouseLeave={e => e.currentTarget.style.color = isActive(to) ? '#C5832B' : '#D1C7C0'}>
              {label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/cart" style={{ position: 'relative', textDecoration: 'none', padding: '8px' }} data-testid="cart-icon">
            <ShoppingCart size={22} color="#D1C7C0" />
            {itemCount > 0 && (
              <span style={{ position: 'absolute', top: '0', right: '0', background: '#C5832B', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-testid="cart-count">
                {itemCount > 9 ? '9+' : itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '24px', padding: '7px 14px', cursor: 'pointer', color: '#FDF8F5', fontFamily: 'Manrope, sans-serif', fontSize: '0.85rem' }} data-testid="user-menu-btn">
                <User size={16} color="#C5832B" />
                <span className="hidden md:inline">{user.name?.split(' ')[0]}</span>
                <ChevronDown size={13} color="#8B7D74" />
              </button>
              {userMenuOpen && (
                <div style={{ position: 'absolute', right: 0, top: '46px', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '12px', minWidth: '190px', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 200 }} data-testid="user-dropdown">
                  {user.role === 'admin' && (
                    <button onClick={() => { navigate('/admin'); setUserMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '12px 16px', background: 'none', border: 'none', color: '#C5832B', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem' }} data-testid="admin-panel-link">
                      <LayoutDashboard size={15} /> Admin Panel
                    </button>
                  )}
                  <button onClick={() => { navigate('/profile'); setUserMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '12px 16px', background: 'none', border: 'none', color: '#D1C7C0', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem' }} data-testid="profile-link">
                    <Package size={15} /> My Orders
                  </button>
                  <button onClick={async () => { await logout(); navigate('/'); setUserMenuOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '12px 16px', background: 'none', border: 'none', color: '#8B7D74', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '0.9rem', borderTop: '1px solid #2A1C14' }} data-testid="logout-btn">
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" style={{ background: '#C5832B', color: '#FDF8F5', textDecoration: 'none', padding: '8px 20px', borderRadius: '24px', fontSize: '0.875rem', fontFamily: 'Manrope, sans-serif', fontWeight: 600 }} data-testid="login-btn">
              Login
            </Link>
          )}

          <button onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} className="md:hidden" data-testid="mobile-menu-btn">
            {mobileOpen ? <X size={24} color="#FDF8F5" /> : <Menu size={24} color="#FDF8F5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{ background: '#140D0A', borderTop: '1px solid #2A1C14', padding: '8px 0' }}>
          {[['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About'], ['/cart', 'Cart']].map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setMobileOpen(false)} style={{ display: 'block', padding: '14px 24px', color: '#D1C7C0', textDecoration: 'none', fontFamily: 'Manrope, sans-serif', borderBottom: '1px solid #2A1C14' }}>
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
