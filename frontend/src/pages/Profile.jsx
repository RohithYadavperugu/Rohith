import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, MapPin, Clock, ChevronRight, User, Phone, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const STATUS_COLOR = { pending: '#C5832B', preparing: '#2B4C7E', out_for_delivery: '#C5832B', delivered: '#3D5A40', cancelled: '#7A2B2B' };
const STATUS_BG = { pending: 'rgba(197,131,43,0.15)', preparing: 'rgba(43,76,126,0.15)', out_for_delivery: 'rgba(197,131,43,0.15)', delivered: 'rgba(61,90,64,0.15)', cancelled: 'rgba(122,43,43,0.15)' };

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/orders/my?limit=20`, { withCredentials: true })
      .then(res => { setOrders(res.data.orders); setTotal(res.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>

        {/* Profile Header */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '32px', marginBottom: '32px', display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }} data-testid="profile-header">
          <div style={{ width: '72px', height: '72px', background: 'rgba(197,131,43,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <User size={32} color="#C5832B" />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.8rem', marginBottom: '4px' }}>{user?.name}</h1>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}><Mail size={14} color="#C5832B" />{user?.email}</span>
              {user?.phone && <span style={{ display: 'flex', alignItems: 'center', gap: '6px', ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}><Phone size={14} color="#C5832B" />{user?.phone}</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#C5832B', fontWeight: 700 }}>{total}</div>
            <div style={{ ...s({ color: '#8B7D74', fontSize: '0.85rem' }) }}>Total Orders</div>
          </div>
        </div>

        {/* Orders */}
        <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.5rem', marginBottom: '20px' }}>Order History</h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', ...s({ color: '#8B7D74' }) }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '60px', textAlign: 'center' }}>
            <Package size={48} color="#2A1C14" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '12px' }}>No orders yet</h3>
            <p style={{ ...s({ color: '#8B7D74', marginBottom: '24px' }) }}>Start exploring our menu!</p>
            <button onClick={() => navigate('/menu')} style={{ background: '#C5832B', color: '#fff', padding: '12px 28px', borderRadius: '28px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600 }) }}>
              Browse Menu
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} data-testid="orders-list">
            {orders.map(order => (
              <div key={order._id} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '20px', cursor: 'pointer', transition: 'border-color 0.2s' }}
                onClick={() => navigate(`/track/${order._id}`)}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#3A2A1C'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#2A1C14'}
                data-testid={`order-${order._id}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ ...s({ color: '#8B7D74', fontSize: '0.82rem' }) }}>#{order._id?.slice(-8).toUpperCase()}</span>
                      <span style={{ background: STATUS_BG[order.status] || 'rgba(197,131,43,0.15)', color: STATUS_COLOR[order.status] || '#C5832B', padding: '3px 10px', borderRadius: '12px', ...s({ fontSize: '0.78rem', fontWeight: 600 }) }}>
                        {order.status?.replace(/_/g, ' ').toUpperCase()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', ...s({ color: '#D1C7C0', fontSize: '0.875rem' }) }}>
                        <Package size={13} color="#C5832B" />
                        {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', ...s({ color: '#D1C7C0', fontSize: '0.875rem' }) }}>
                        <Clock size={13} color="#C5832B" />
                        {order.created_at ? new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                      </span>
                      {order.delivery_address && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}>
                          <MapPin size={13} color="#8B7D74" />{order.delivery_address.city}
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {order.items?.slice(0, 3).map((item, i) => (
                        <span key={i} style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem', background: '#1C130E', padding: '3px 10px', borderRadius: '10px' }) }}>{item.name}</span>
                      ))}
                      {order.items?.length > 3 && <span style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem' }) }}>+{order.items.length - 3} more</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '1.2rem', fontWeight: 700 }}>₹{order.total}</span>
                    <ChevronRight size={18} color="#8B7D74" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
