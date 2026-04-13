import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Users, BarChart3, LogOut, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/inventory', label: 'Inventory', Icon: Package },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingBag },
  { to: '/admin/staff', label: 'Staff', Icon: Users },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0A0604', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{ width: '240px', background: '#0D0906', borderRight: '1px solid #2A1C14', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid #2A1C14' }}>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: '#C5832B', marginBottom: '2px' }}>PVS Admin</div>
          <div style={{ fontFamily: 'Manrope, sans-serif', fontSize: '0.75rem', color: '#8B7D74' }}>Management Portal</div>
        </div>

        <nav style={{ flex: 1, padding: '16px 8px' }}>
          {NAV_ITEMS.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', marginBottom: '4px', textDecoration: 'none',
              fontFamily: 'Manrope, sans-serif', fontSize: '0.875rem', fontWeight: isActive ? 600 : 400,
              background: isActive ? 'rgba(197,131,43,0.12)' : 'none',
              color: isActive ? '#C5832B' : '#D1C7C0',
              transition: 'all 0.2s',
            })}
              onMouseEnter={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = 'rgba(253,248,245,0.04)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; }}
              data-testid={`admin-nav-${label.toLowerCase()}`}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 8px', borderTop: '1px solid #2A1C14' }}>
          <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 14px', background: 'none', border: 'none', color: '#8B7D74', cursor: 'pointer', borderRadius: '10px', fontFamily: 'Manrope, sans-serif', fontSize: '0.875rem', marginBottom: '4px' }}
            data-testid="admin-back-to-site">
            <ChevronLeft size={17} /> Back to Site
          </button>
          <button onClick={async () => { await logout(); navigate('/'); }} style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 14px', background: 'none', border: 'none', color: '#8B7D74', cursor: 'pointer', borderRadius: '10px', fontFamily: 'Manrope, sans-serif', fontSize: '0.875rem' }}
            data-testid="admin-logout">
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: 'auto', background: '#0A0604' }}>
        <Outlet />
      </main>
    </div>
  );
}
