import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Package, ChefHat, Truck, CheckCircle2, XCircle, Clock, ArrowLeft } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Package, desc: 'Your order has been received' },
  { key: 'preparing', label: 'Preparing', icon: ChefHat, desc: 'Our bakers are crafting your order' },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, desc: 'Your order is on its way!' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2, desc: 'Order delivered successfully' },
];

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId || orderId === 'my') { navigate('/profile'); return; }
    axios.get(`${API}/orders/${orderId}`, { withCredentials: true })
      .then(res => setOrder(res.data))
      .catch(e => setError(e.response?.data?.detail || 'Order not found'))
      .finally(() => setLoading(false));
  }, [orderId, navigate]);

  if (loading) return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#C5832B', fontFamily: 'Playfair Display, serif', fontSize: '1.5rem' }}>Loading order...</div>
    </div>
  );

  if (error || !order) return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
      <XCircle size={56} color="#7A2B2B" />
      <p style={{ ...s({ color: '#D1C7C0', fontSize: '1.1rem' }) }}>{error || 'Order not found'}</p>
      <button onClick={() => navigate('/profile')} style={{ background: '#C5832B', color: '#fff', padding: '12px 24px', borderRadius: '28px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600 }) }}>View My Orders</button>
    </div>
  );

  const currentIdx = STATUS_STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
        <button onClick={() => navigate('/profile')} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#8B7D74', cursor: 'pointer', marginBottom: '32px', ...s({ fontSize: '0.9rem' }) }}>
          <ArrowLeft size={16} /> Back to Orders
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: '#FDF8F5', marginBottom: '4px' }}>Order Tracking</h1>
            <p style={{ ...s({ color: '#8B7D74', fontSize: '0.85rem' }) }}>Order ID: {order._id}</p>
          </div>
          <span style={{ background: isCancelled ? 'rgba(122,43,43,0.2)' : 'rgba(61,90,64,0.2)', color: isCancelled ? '#e07070' : '#6DBF7E', padding: '6px 16px', borderRadius: '20px', ...s({ fontSize: '0.85rem', fontWeight: 600 }) }}
            data-testid="order-status-badge">
            {order.status?.replace(/_/g, ' ').toUpperCase()}
          </span>
        </div>

        {/* Progress Timeline */}
        {!isCancelled && (
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '32px', marginBottom: '24px' }} data-testid="order-timeline">
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '24px', left: '24px', right: '24px', height: '2px', background: '#2A1C14', zIndex: 0 }} />
              <div style={{ position: 'absolute', top: '24px', left: '24px', height: '2px', background: '#C5832B', zIndex: 0, width: `${Math.max(0, (currentIdx / (STATUS_STEPS.length - 1)) * 100)}%`, transition: 'width 0.5s ease' }} />
              {STATUS_STEPS.map((step, i) => {
                const Icon = step.icon;
                const done = i <= currentIdx;
                return (
                  <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, flex: 1 }} data-testid={`step-${step.key}`}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: done ? '#C5832B' : '#1C130E', border: `2px solid ${done ? '#C5832B' : '#2A1C14'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease' }}>
                      <Icon size={20} color={done ? '#fff' : '#8B7D74'} />
                    </div>
                    <p style={{ ...s({ color: done ? '#FDF8F5' : '#8B7D74', fontSize: '0.75rem', fontWeight: done ? 600 : 400, marginTop: '10px', textAlign: 'center' }) }}>{step.label}</p>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <p style={{ ...s({ color: '#D1C7C0' }) }}>{STATUS_STEPS[currentIdx]?.desc || ''}</p>
              {order.status === 'out_for_delivery' && (
                <p style={{ ...s({ color: '#C5832B', fontSize: '0.875rem', marginTop: '8px' }) }}>Estimated delivery: 30-45 minutes</p>
              )}
            </div>
          </div>
        )}

        {/* Order Items */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.1rem' }}>Order Items</h3>
          {order.items?.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0', borderBottom: i < order.items.length - 1 ? '1px solid #2A1C14' : 'none' }}>
              <img src={item.image_url || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=100'} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=100'; }} />
              <div style={{ flex: 1 }}>
                <p style={{ ...s({ color: '#FDF8F5', fontWeight: 600, marginBottom: '2px' }) }}>{item.name}</p>
                <p style={{ ...s({ color: '#8B7D74', fontSize: '0.85rem' }) }}>Qty: {item.quantity} × ₹{item.price}</p>
              </div>
              <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontWeight: 700 }}>₹{(item.price * item.quantity).toFixed(0)}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid #2A1C14', marginTop: '16px', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ ...s({ color: '#8B7D74' }) }}>Subtotal</span>
              <span style={{ ...s({ color: '#D1C7C0' }) }}>₹{order.subtotal}</span>
            </div>
            {order.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ ...s({ color: '#3D5A40' }) }}>Discount</span>
                <span style={{ ...s({ color: '#6DBF7E' }) }}>-₹{order.discount}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ ...s({ color: '#8B7D74' }) }}>Delivery</span>
              <span style={{ ...s({ color: '#D1C7C0' }) }}>{order.delivery_fee === 0 ? 'FREE' : `₹${order.delivery_fee}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.1rem' }}>Total</span>
              <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '1.3rem', fontWeight: 700 }}>₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        {order.delivery_address && (
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '24px' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '16px', fontSize: '1.1rem' }}>Delivery Address</h3>
            <p style={{ ...s({ color: '#D1C7C0', lineHeight: 1.7 }) }}>
              {order.delivery_address.full_name}<br />
              {order.delivery_address.address_line1}{order.delivery_address.address_line2 ? `, ${order.delivery_address.address_line2}` : ''}<br />
              {order.delivery_address.city} - {order.delivery_address.pincode}<br />
              <span style={{ color: '#C5832B' }}>{order.delivery_address.phone}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
