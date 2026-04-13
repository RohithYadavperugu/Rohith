import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Phone, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

export default function Auth() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });

  const formatError = (detail) => {
    if (!detail) return 'Something went wrong';
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map(e => e?.msg || JSON.stringify(e)).join('. ');
    return String(detail);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) throw new Error('Name is required');
        await register(form.name, form.email, form.password, form.phone);
      }
      navigate('/');
    } catch (err) {
      setError(formatError(err.response?.data?.detail) || err.message);
    } finally { setLoading(false); }
  };

  const inp = (key, label, type, Icon, placeholder) => (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.85rem', marginBottom: '8px', fontWeight: 500 }) }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <Icon size={16} color="#8B7D74" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type={key === 'password' ? (showPass ? 'text' : 'password') : type}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
          style={{ width: '100%', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '12px', padding: '12px 44px 12px 42px', color: '#FDF8F5', ...s({ fontSize: '0.9rem', outline: 'none' }) }}
          onFocus={e => e.target.style.borderColor = '#C5832B'}
          onBlur={e => e.target.style.borderColor = '#2A1C14'}
          data-testid={`auth-${key}`}
        />
        {key === 'password' && (
          <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}>
            {showPass ? <EyeOff size={16} color="#8B7D74" /> : <Eye size={16} color="#8B7D74" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px 40px' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#FDF8F5', marginBottom: '8px' }}>
            {tab === 'login' ? 'Welcome Back' : 'Join PVS Bakers'}
          </h1>
          <p style={{ ...s({ color: '#8B7D74', fontSize: '0.9rem' }) }}>
            {tab === 'login' ? 'Sign in to order your favorites' : 'Create an account to get started'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div style={{ display: 'flex', background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '12px', padding: '4px', marginBottom: '32px' }}>
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }} style={{ flex: 1, padding: '10px', background: tab === t ? '#C5832B' : 'none', borderRadius: '8px', border: 'none', color: tab === t ? '#fff' : '#8B7D74', cursor: 'pointer', ...s({ fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s' }) }}
              data-testid={`tab-${t}`}>
              {t === 'login' ? 'Login' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '32px' }} data-testid="auth-form">
          {tab === 'register' && inp('name', 'Full Name', 'text', User, 'Your full name')}
          {inp('email', 'Email Address', 'email', Mail, 'you@example.com')}
          {tab === 'register' && inp('phone', 'Phone Number', 'tel', Phone, '+91 9876543210')}
          {inp('password', 'Password', 'password', Lock, '••••••••')}

          {error && (
            <div style={{ background: 'rgba(122,43,43,0.2)', border: '1px solid #7A2B2B', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px' }} data-testid="auth-error">
              <p style={{ ...s({ color: '#e07070', fontSize: '0.875rem', margin: 0 }) }}>{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} style={{ width: '100%', background: loading ? '#8B7D74' : '#C5832B', color: '#fff', padding: '14px', borderRadius: '12px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', ...s({ fontWeight: 700, fontSize: '1rem', transition: 'background 0.2s' }) }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#D49A47'; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#C5832B'; }}
            data-testid="auth-submit">
            {loading ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create Account'}
          </button>

          {tab === 'login' && (
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <p style={{ ...s({ color: '#8B7D74', fontSize: '0.82rem' }) }}>Demo: admin@pvsbakers.com / admin123</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
