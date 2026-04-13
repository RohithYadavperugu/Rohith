import { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronDown, Package, Eye } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const STATUSES = ['pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_COLOR = { pending: '#C5832B', preparing: '#2B4C7E', out_for_delivery: '#D49A47', delivered: '#3D5A40', cancelled: '#7A2B2B' };
const STATUS_BG = { pending: 'rgba(197,131,43,0.12)', preparing: 'rgba(43,76,126,0.12)', out_for_delivery: 'rgba(212,154,71,0.12)', delivered: 'rgba(61,90,64,0.12)', cancelled: 'rgba(122,43,43,0.12)' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [page, setPage] = useState(1);

  const fetchOrders = async () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (statusFilter) params.set('status', statusFilter);
    const { data } = await axios.get(`${API}/orders?${params}`, { withCredentials: true });
    setOrders(data.orders);
    setTotal(data.total);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, [statusFilter, page]);

  const updateStatus = async (orderId, newStatus) => {
    await axios.patch(`${API}/orders/${orderId}/status`, { status: newStatus }, { withCredentials: true });
    fetchOrders();
  };

  return (
    <div style={{ padding: '32px' }} data-testid="admin-orders">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '2rem', marginBottom: '4px' }}>Orders</h1>
        <p style={{ ...s({ color: '#8B7D74' }) }}>{total} total orders</p>
      </div>

      {/* Status Filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {[['', 'All'], ...STATUSES.map(s => [s, s.replace(/_/g, ' ')])].map(([val, label]) => (
          <button key={val} onClick={() => { setStatusFilter(val); setPage(1); }} style={{ padding: '7px 16px', background: statusFilter === val ? '#C5832B' : '#140D0A', border: `1px solid ${statusFilter === val ? '#C5832B' : '#2A1C14'}`, borderRadius: '20px', color: statusFilter === val ? '#fff' : '#D1C7C0', cursor: 'pointer', ...s({ fontSize: '0.82rem', fontWeight: 500, textTransform: 'capitalize' }) }}
            data-testid={`filter-${val || 'all'}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <p style={{ ...s({ color: '#8B7D74' }) }}>Loading orders...</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orders.length === 0 ? (
            <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '60px', textAlign: 'center' }}>
              <Package size={40} color="#2A1C14" style={{ marginBottom: '12px' }} />
              <p style={{ ...s({ color: '#8B7D74' }) }}>No orders found</p>
            </div>
          ) : orders.map(order => (
            <div key={order._id} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', overflow: 'hidden' }} data-testid={`order-row-${order._id}`}>
              <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem' }) }}>#{order._id?.slice(-8).toUpperCase()}</span>
                    <span style={{ background: STATUS_BG[order.status], color: STATUS_COLOR[order.status], padding: '2px 10px', borderRadius: '10px', ...s({ fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }) }}>
                      {order.status?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div style={{ ...s({ color: '#FDF8F5', fontWeight: 500, fontSize: '0.9rem', marginBottom: '4px' }) }}>{order.user_name || order.user_email}</div>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    <span style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem' }) }}>{order.items?.length} items</span>
                    <span style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem' }) }}>{new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    {order.delivery_address && <span style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem' }) }}>{order.delivery_address.city}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '1.1rem', fontWeight: 700 }}>₹{order.total}</span>
                  {/* Status update dropdown */}
                  <div style={{ position: 'relative' }}>
                    <select value={order.status} onChange={e => updateStatus(order._id, e.target.value)} style={{ appearance: 'none', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '8px', padding: '7px 28px 7px 12px', color: '#FDF8F5', ...s({ fontSize: '0.82rem', cursor: 'pointer', outline: 'none' }) }}
                      data-testid={`status-select-${order._id}`}>
                      {STATUSES.map(st => <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>)}
                    </select>
                    <ChevronDown size={13} color="#8B7D74" style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  </div>
                  <button onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)} style={{ width: '32px', height: '32px', background: 'rgba(197,131,43,0.1)', border: '1px solid rgba(197,131,43,0.3)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    data-testid={`expand-order-${order._id}`}>
                    <Eye size={14} color="#C5832B" />
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedOrder === order._id && (
                <div style={{ borderTop: '1px solid #2A1C14', padding: '16px 20px', background: '#1C130E' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div>
                      <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }) }}>Items</p>
                      {order.items?.map((item, i) => (
                        <p key={i} style={{ ...s({ color: '#D1C7C0', fontSize: '0.85rem', marginBottom: '4px' }) }}>{item.name} × {item.quantity} — ₹{(item.price * item.quantity).toFixed(0)}</p>
                      ))}
                    </div>
                    {order.delivery_address && (
                      <div>
                        <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }) }}>Delivery Address</p>
                        <p style={{ ...s({ color: '#D1C7C0', fontSize: '0.85rem', lineHeight: 1.6 }) }}>
                          {order.delivery_address.full_name}<br />
                          {order.delivery_address.address_line1}<br />
                          {order.delivery_address.city} {order.delivery_address.pincode}<br />
                          {order.delivery_address.phone}
                        </p>
                      </div>
                    )}
                    <div>
                      <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }) }}>Summary</p>
                      <p style={{ ...s({ color: '#D1C7C0', fontSize: '0.85rem' }) }}>Subtotal: ₹{order.subtotal}</p>
                      {order.discount > 0 && <p style={{ ...s({ color: '#6DBF7E', fontSize: '0.85rem' }) }}>Discount: -₹{order.discount}</p>}
                      <p style={{ ...s({ color: '#D1C7C0', fontSize: '0.85rem' }) }}>Delivery: {order.delivery_fee === 0 ? 'FREE' : `₹${order.delivery_fee}`}</p>
                      <p style={{ ...s({ color: '#C5832B', fontSize: '0.95rem', fontWeight: 700 }) }}>Total: ₹{order.total}</p>
                      <p style={{ ...s({ color: '#6DBF7E', fontSize: '0.8rem', marginTop: '4px' }) }}>Payment: {order.payment_method?.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 15 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {Array(Math.ceil(total / 15)).fill(0).slice(0, 8).map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)} style={{ width: '34px', height: '34px', background: page === i + 1 ? '#C5832B' : '#140D0A', border: `1px solid ${page === i + 1 ? '#C5832B' : '#2A1C14'}`, borderRadius: '8px', color: '#FDF8F5', cursor: 'pointer', ...s({ fontSize: '0.875rem' }) }}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
