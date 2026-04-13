import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const STATUS_COLOR = { pending: '#C5832B', preparing: '#2B4C7E', out_for_delivery: '#D49A47', delivered: '#3D5A40', cancelled: '#7A2B2B' };

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/admin/analytics`, { withCredentials: true })
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: '40px', textAlign: 'center', ...s({ color: '#8B7D74' }) }}>Loading analytics...</div>
  );

  const stats = [
    { label: 'Total Revenue', value: `₹${data?.total_revenue?.toFixed(0) || 0}`, sub: `₹${data?.monthly_revenue?.toFixed(0) || 0} this month`, Icon: TrendingUp, color: '#C5832B' },
    { label: 'Total Orders', value: data?.total_orders || 0, sub: 'All time', Icon: ShoppingBag, color: '#2B4C7E' },
    { label: 'Customers', value: data?.total_customers || 0, sub: 'Registered users', Icon: Users, color: '#3D5A40' },
    { label: 'Products', value: data?.total_products || 0, sub: 'Menu items', Icon: Package, color: '#8A3A19' },
  ];

  return (
    <div style={{ padding: '32px' }} data-testid="admin-dashboard">
      <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '2rem', marginBottom: '8px' }}>Dashboard</h1>
      <p style={{ ...s({ color: '#8B7D74', marginBottom: '32px' }) }}>Welcome back, here's what's happening today</p>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }} data-testid="stats-cards">
        {stats.map(({ label, value, sub, Icon, color }) => (
          <div key={label} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ ...s({ color: '#8B7D74', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }) }}>{label}</p>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', fontWeight: 700, color: '#FDF8F5' }}>{value}</div>
                <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', marginTop: '6px' }) }}>{sub}</p>
              </div>
              <div style={{ width: '44px', height: '44px', background: `${color}22`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} color={color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {/* Revenue Chart */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px' }} data-testid="revenue-chart">
          <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.1rem' }}>Revenue (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.daily_revenue || []}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C5832B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C5832B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A1C14" />
              <XAxis dataKey="date" tick={{ fill: '#8B7D74', fontSize: 11, fontFamily: 'Manrope' }} />
              <YAxis tick={{ fill: '#8B7D74', fontSize: 11, fontFamily: 'Manrope' }} tickFormatter={v => `₹${v}`} />
              <Tooltip contentStyle={{ background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '8px', fontFamily: 'Manrope', color: '#FDF8F5' }} formatter={v => [`₹${v}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#C5832B" fill="url(#colorRev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by Status */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px' }} data-testid="orders-chart">
          <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.1rem' }}>Orders by Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.orders_by_status || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A1C14" />
              <XAxis dataKey="status" tick={{ fill: '#8B7D74', fontSize: 10, fontFamily: 'Manrope' }} tickFormatter={v => v?.replace(/_/g, ' ')} />
              <YAxis tick={{ fill: '#8B7D74', fontSize: 11, fontFamily: 'Manrope' }} />
              <Tooltip contentStyle={{ background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '8px', fontFamily: 'Manrope', color: '#FDF8F5' }} />
              <Bar dataKey="count" fill="#C5832B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Best Sellers */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px' }} data-testid="best-sellers">
          <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.1rem' }}>Best Sellers</h3>
          {data?.best_sellers?.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < data.best_sellers.length - 1 ? '1px solid #2A1C14' : 'none' }}>
              <div>
                <span style={{ ...s({ color: '#FDF8F5', fontSize: '0.9rem', fontWeight: 500 }) }}>{item.name}</span>
                <div style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem' }) }}>{item.quantity} sold</div>
              </div>
              <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '0.95rem', fontWeight: 700 }}>₹{item.revenue?.toFixed(0)}</span>
            </div>
          ))}
          {!data?.best_sellers?.length && <p style={{ ...s({ color: '#8B7D74', textAlign: 'center', padding: '20px' }) }}>No sales data yet</p>}
        </div>

        {/* Recent Orders */}
        <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px' }} data-testid="recent-orders">
          <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.1rem' }}>Recent Orders</h3>
          {data?.recent_orders?.map((order, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < data.recent_orders.length - 1 ? '1px solid #2A1C14' : 'none' }}>
              <div>
                <span style={{ ...s({ color: '#FDF8F5', fontSize: '0.875rem', fontWeight: 500 }) }}>{order.user_name || 'Customer'}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                  <span style={{ background: `${STATUS_COLOR[order.status] || '#C5832B'}22`, color: STATUS_COLOR[order.status] || '#C5832B', padding: '2px 8px', borderRadius: '8px', ...s({ fontSize: '0.72rem', fontWeight: 600 }) }}>
                    {order.status?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
              <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontWeight: 700 }}>₹{order.total}</span>
            </div>
          ))}
          {!data?.recent_orders?.length && <p style={{ ...s({ color: '#8B7D74', textAlign: 'center', padding: '20px' }) }}>No orders yet</p>}
        </div>
      </div>
    </div>
  );
}
