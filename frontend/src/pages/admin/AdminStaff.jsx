import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Users } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

const ROLES = ['Baker', 'Cashier', 'Delivery', 'Manager', 'Helper', 'Cleaner'];
const EMPTY = { name: '', role: 'Baker', salary: '', phone: '', email: '', join_date: '' };

export default function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchStaff = async () => {
    setLoading(true);
    const { data } = await axios.get(`${API}/admin/staff`, { withCredentials: true });
    setStaff(data);
    setLoading(false);
  };

  useEffect(() => { fetchStaff(); }, []);

  const openAdd = () => { setForm(EMPTY); setEditItem(null); setModalOpen(true); };
  const openEdit = (p) => { setForm({ ...p, salary: String(p.salary) }); setEditItem(p); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, salary: parseFloat(form.salary) };
      if (editItem) {
        await axios.put(`${API}/admin/staff/${editItem._id}`, payload, { withCredentials: true });
      } else {
        await axios.post(`${API}/admin/staff`, payload, { withCredentials: true });
      }
      setModalOpen(false);
      fetchStaff();
    } catch (e) { alert(e.response?.data?.detail || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this staff member?')) return;
    await axios.delete(`${API}/admin/staff/${id}`, { withCredentials: true });
    fetchStaff();
  };

  const totalSalary = staff.reduce((sum, s) => sum + (s.salary || 0), 0);
  const activeCount = staff.filter(s => s.is_active !== false).length;

  const field = (key, label, type = 'text', opts = {}) => (
    <div>
      <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>{label}</label>
      <input type={type} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} {...opts}
        style={{ width: '100%', background: '#0A0604', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 12px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none' }) }}
        onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'}
        data-testid={`staff-form-${key}`} />
    </div>
  );

  return (
    <div style={{ padding: '32px' }} data-testid="admin-staff">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '2rem', marginBottom: '4px' }}>Staff Management</h1>
          <p style={{ ...s({ color: '#8B7D74' }) }}>{staff.length} team members</p>
        </div>
        <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#C5832B', color: '#fff', padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600 }) }} data-testid="add-staff-btn">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[['Total Staff', staff.length, '#C5832B'], ['Active', activeCount, '#3D5A40'], ['Total Salary', `₹${totalSalary.toLocaleString()}`, '#2B4C7E']].map(([label, val, color]) => (
          <div key={label} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '14px', padding: '20px' }}>
            <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }) }}>{label}</p>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem', fontWeight: 700, color }}>{val}</div>
          </div>
        ))}
      </div>

      {loading ? <p style={{ ...s({ color: '#8B7D74' }) }}>Loading staff...</p> : (
        staff.length === 0 ? (
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '60px', textAlign: 'center' }}>
            <Users size={40} color="#2A1C14" style={{ marginBottom: '12px' }} />
            <p style={{ ...s({ color: '#8B7D74' }) }}>No staff members yet. Add your team!</p>
          </div>
        ) : (
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', ...s({ fontSize: '0.875rem' }) }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #2A1C14', background: '#1C130E' }}>
                    {['Name', 'Role', 'Phone', 'Email', 'Salary', 'Joined', 'Status', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', ...s({ color: '#8B7D74', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em' }) }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member, i) => (
                    <tr key={member._id} style={{ borderBottom: i < staff.length - 1 ? '1px solid #2A1C14' : 'none' }} data-testid={`staff-row-${member._id}`}>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '36px', background: 'rgba(197,131,43,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '0.9rem', fontWeight: 600 }}>{member.name?.[0]?.toUpperCase()}</span>
                          </div>
                          <span style={{ ...s({ color: '#FDF8F5', fontWeight: 500 }) }}>{member.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}><span style={{ background: 'rgba(197,131,43,0.1)', color: '#C5832B', padding: '3px 10px', borderRadius: '10px', ...s({ fontSize: '0.8rem', fontWeight: 600 }) }}>{member.role}</span></td>
                      <td style={{ padding: '14px 16px', ...s({ color: '#D1C7C0' }) }}>{member.phone || '-'}</td>
                      <td style={{ padding: '14px 16px', ...s({ color: '#D1C7C0' }) }}>{member.email || '-'}</td>
                      <td style={{ padding: '14px 16px', fontFamily: 'Playfair Display, serif', color: '#C5832B', fontWeight: 700 }}>₹{member.salary?.toLocaleString()}</td>
                      <td style={{ padding: '14px 16px', ...s({ color: '#8B7D74', fontSize: '0.82rem' }) }}>{member.join_date || '-'}</td>
                      <td style={{ padding: '14px 16px' }}><span style={{ ...s({ color: member.is_active !== false ? '#6DBF7E' : '#e07070', fontSize: '0.82rem', fontWeight: 600 }) }}>{member.is_active !== false ? 'Active' : 'Inactive'}</span></td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => openEdit(member)} style={{ width: '32px', height: '32px', background: 'rgba(197,131,43,0.1)', border: '1px solid rgba(197,131,43,0.3)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-testid={`edit-staff-${member._id}`}><Edit2 size={13} color="#C5832B" /></button>
                          <button onClick={() => handleDelete(member._id)} style={{ width: '32px', height: '32px', background: 'rgba(122,43,43,0.1)', border: '1px solid rgba(122,43,43,0.3)', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} data-testid={`delete-staff-${member._id}`}><Trash2 size={13} color="#e07070" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '24px' }} data-testid="staff-modal">
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '480px', position: 'relative' }}>
            <button onClick={() => setModalOpen(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#8B7D74" /></button>
            <h2 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '24px' }}>{editItem ? 'Edit Staff' : 'Add Staff Member'}</h2>
            <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ gridColumn: 'span 2' }}>{field('name', 'Full Name *', 'text', { required: true })}</div>
              <div>
                <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>Role *</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} style={{ width: '100%', background: '#0A0604', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 12px', color: '#FDF8F5', ...s({ fontSize: '0.875rem', outline: 'none' }) }}
                  onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'} data-testid="staff-form-role">
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              {field('salary', 'Salary (₹/month) *', 'number', { required: true, min: 0 })}
              {field('phone', 'Phone *', 'tel', { required: true })}
              {field('email', 'Email', 'email')}
              <div style={{ gridColumn: 'span 2' }}>{field('join_date', 'Join Date', 'date')}</div>
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px' }}>
                <button type="submit" disabled={saving} style={{ flex: 1, background: '#C5832B', color: '#fff', padding: '12px', borderRadius: '10px', border: 'none', cursor: saving ? 'not-allowed' : 'pointer', ...s({ fontWeight: 600 }) }} data-testid="save-staff-btn">
                  {saving ? 'Saving...' : editItem ? 'Update' : 'Add Staff'}
                </button>
                <button type="button" onClick={() => setModalOpen(false)} style={{ padding: '12px 20px', background: 'none', border: '1px solid #2A1C14', borderRadius: '10px', color: '#8B7D74', cursor: 'pointer', ...s({}) }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
