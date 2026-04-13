import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Trash2, Plus, Minus, Tag, MapPin, CreditCard, X, CheckCircle2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const s = (x) => ({ fontFamily: 'Manrope, sans-serif', ...x });

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, total, itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [address, setAddress] = useState({ full_name: user?.name || '', phone: user?.phone || '', address_line1: '', address_line2: '', city: 'Chennai', pincode: '' });
  const [step, setStep] = useState('cart'); // cart | checkout | payment | success
  const [paymentModal, setPaymentModal] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [placing, setPlacing] = useState(false);

  const delivery_fee = total >= 500 ? 0 : 40;
  const discount = couponData?.discount || 0;
  const finalTotal = total - discount + delivery_fee;

  const validateCoupon = async () => {
    setCouponError('');
    if (!couponCode.trim()) return;
    try {
      const { data } = await axios.post(`${API}/orders/validate-coupon`, { coupon_code: couponCode, order_total: total }, { withCredentials: true });
      setCouponData(data);
    } catch (e) {
      setCouponError(e.response?.data?.detail || 'Invalid coupon');
      setCouponData(null);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) { navigate('/auth'); return; }
    const required = ['full_name', 'phone', 'address_line1', 'city', 'pincode'];
    if (required.some(f => !address[f]?.trim())) { alert('Please fill all required address fields'); return; }
    setPaymentModal(true);
  };

  const handlePayment = async () => {
    setPlacing(true);
    try {
      const { data } = await axios.post(`${API}/orders`, {
        items: cart.map(i => ({ product_id: i.product_id, name: i.name, price: i.price, quantity: i.quantity, image_url: i.image_url })),
        delivery_address: address,
        payment_method: 'mock_payment',
        coupon_code: couponData?.code || null,
        discount,
        notes: ''
      }, { withCredentials: true });
      setOrderId(data._id);
      clearCart();
      setPaymentModal(false);
      setStep('success');
    } catch (e) {
      alert(e.response?.data?.detail || 'Order failed. Please try again.');
    } finally { setPlacing(false); }
  };

  if (step === 'success') {
    return (
      <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '48px 24px', maxWidth: '480px' }} data-testid="order-success">
          <CheckCircle2 size={72} color="#C5832B" style={{ marginBottom: '24px' }} />
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#FDF8F5', marginBottom: '12px' }}>Order Placed!</h2>
          <p style={{ ...s({ color: '#D1C7C0', marginBottom: '32px', lineHeight: 1.7 }) }}>Your delicious order is being prepared. Track it live!</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate(`/track/${orderId}`)} style={{ background: '#C5832B', color: '#fff', padding: '12px 28px', borderRadius: '28px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600 }) }} data-testid="track-order-btn">
              Track Order
            </button>
            <button onClick={() => navigate('/menu')} style={{ background: 'none', border: '1px solid #2A1C14', color: '#D1C7C0', padding: '12px 28px', borderRadius: '28px', cursor: 'pointer', ...s({}) }}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '48px' }} data-testid="empty-cart">
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🛒</div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: '#FDF8F5', marginBottom: '12px' }}>Your cart is empty</h2>
          <p style={{ ...s({ color: '#8B7D74', marginBottom: '28px' }) }}>Add some delicious items from our menu!</p>
          <button onClick={() => navigate('/menu')} style={{ background: '#C5832B', color: '#fff', padding: '12px 32px', borderRadius: '28px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 600, fontSize: '1rem' }) }}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#0A0604', minHeight: '100vh', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem, 4vw, 2.8rem)', color: '#FDF8F5', marginBottom: '32px' }}>
          {step === 'cart' ? `Your Cart (${itemCount})` : 'Checkout'}
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          {/* Left: Cart Items or Address */}
          <div style={{ flex: 2 }}>
            {step === 'cart' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} data-testid="cart-items">
                {cart.map(item => (
                  <div key={item.product_id} style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' }} data-testid={`cart-item-${item.product_id}`}>
                    <img src={item.image_url || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200'} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200'; }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', margin: '0 0 4px', fontSize: '0.95rem' }} className="line-clamp-1">{item.name}</h4>
                      <p style={{ ...s({ color: '#C5832B', fontSize: '1rem', fontWeight: 700, margin: '0 0 10px' }) }}>₹{item.price}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} style={{ width: '28px', height: '28px', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={12} color="#FDF8F5" /></button>
                        <span style={{ ...s({ color: '#FDF8F5', fontWeight: 600, minWidth: '24px', textAlign: 'center' }) }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} style={{ width: '28px', height: '28px', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={12} color="#FDF8F5" /></button>
                        <button onClick={() => removeFromCart(item.product_id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={16} color="#8B7D74" /></button>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontWeight: 700, fontSize: '1.1rem' }}>₹{(item.price * item.quantity).toFixed(0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Checkout Address Form */
              <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '28px' }} data-testid="checkout-form">
                <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}><MapPin size={20} color="#C5832B" /> Delivery Address</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {[['full_name', 'Full Name *', 'text', true], ['phone', 'Phone *', 'tel', true], ['address_line1', 'Address Line 1 *', 'text', true], ['address_line2', 'Address Line 2', 'text', false], ['city', 'City *', 'text', true], ['pincode', 'Pincode *', 'text', true]].map(([key, label, type, req]) => (
                    <div key={key} style={{ gridColumn: key === 'address_line1' || key === 'address_line2' ? 'span 2' : 'auto' }}>
                      <label style={{ ...s({ display: 'block', color: '#D1C7C0', fontSize: '0.8rem', marginBottom: '6px' }) }}>{label}</label>
                      <input type={type} value={address[key]} onChange={e => setAddress(p => ({ ...p, [key]: e.target.value }))} required={req} style={{ width: '100%', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '10px', padding: '10px 14px', color: '#FDF8F5', ...s({ fontSize: '0.9rem', outline: 'none' }) }}
                        onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'}
                        data-testid={`address-${key}`} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Summary */}
          <div style={{ minWidth: '280px' }}>
            <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '16px', padding: '24px', position: 'sticky', top: '80px' }} data-testid="order-summary">
              <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', marginBottom: '20px', fontSize: '1.2rem' }}>Order Summary</h3>

              {cart.map(item => (
                <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ ...s({ color: '#D1C7C0', fontSize: '0.875rem' }) }} className="line-clamp-1">{item.name} × {item.quantity}</span>
                  <span style={{ ...s({ color: '#FDF8F5', fontSize: '0.875rem', fontWeight: 600, flexShrink: 0, marginLeft: '8px' }) }}>₹{(item.price * item.quantity).toFixed(0)}</span>
                </div>
              ))}

              <div style={{ borderTop: '1px solid #2A1C14', margin: '16px 0', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}>Subtotal</span>
                  <span style={{ ...s({ color: '#D1C7C0' }) }}>₹{total.toFixed(0)}</span>
                </div>
                {discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ ...s({ color: '#3D5A40', fontSize: '0.875rem' }) }}>Discount ({couponData?.code})</span>
                    <span style={{ ...s({ color: '#6DBF7E' }) }}>-₹{discount.toFixed(0)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <span style={{ ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}>Delivery {total >= 500 ? '(Free!)' : ''}</span>
                  <span style={{ ...s({ color: delivery_fee === 0 ? '#6DBF7E' : '#D1C7C0' }) }}>{delivery_fee === 0 ? 'FREE' : `₹${delivery_fee}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #2A1C14', paddingTop: '16px' }}>
                  <span style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.1rem' }}>Total</span>
                  <span style={{ fontFamily: 'Playfair Display, serif', color: '#C5832B', fontSize: '1.3rem', fontWeight: 700 }}>₹{finalTotal.toFixed(0)}</span>
                </div>
              </div>

              {/* Coupon */}
              {step === 'cart' && (
                <div style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                      <Tag size={14} color="#8B7D74" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input placeholder="Coupon code" value={couponCode} onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); setCouponData(null); }} style={{ width: '100%', background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '8px', padding: '9px 10px 9px 30px', color: '#FDF8F5', ...s({ fontSize: '0.85rem', outline: 'none' }) }}
                        onFocus={e => e.target.style.borderColor = '#C5832B'} onBlur={e => e.target.style.borderColor = '#2A1C14'}
                        data-testid="coupon-input" />
                    </div>
                    <button onClick={validateCoupon} style={{ background: '#1C130E', border: '1px solid #C5832B', color: '#C5832B', padding: '0 14px', borderRadius: '8px', cursor: 'pointer', ...s({ fontSize: '0.85rem', fontWeight: 600 }) }} data-testid="apply-coupon-btn">Apply</button>
                  </div>
                  {couponError && <p style={{ ...s({ color: '#c0392b', fontSize: '0.8rem', marginTop: '6px' }) }}>{couponError}</p>}
                  {couponData && <p style={{ ...s({ color: '#6DBF7E', fontSize: '0.8rem', marginTop: '6px' }) }}>✓ {couponData.description}</p>}
                </div>
              )}

              {total < 500 && <p style={{ ...s({ color: '#8B7D74', fontSize: '0.78rem', marginBottom: '16px', textAlign: 'center' }) }}>Add ₹{(500 - total).toFixed(0)} more for free delivery!</p>}

              {step === 'cart' ? (
                <button onClick={() => { if (!user) navigate('/auth'); else setStep('checkout'); }} style={{ width: '100%', background: '#C5832B', color: '#fff', padding: '14px', borderRadius: '12px', border: 'none', cursor: 'pointer', ...s({ fontWeight: 700, fontSize: '1rem' }) }} data-testid="proceed-checkout-btn">
                  {user ? 'Proceed to Checkout' : 'Login to Checkout'}
                </button>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button onClick={handlePlaceOrder} style={{ width: '100%', background: '#C5832B', color: '#fff', padding: '14px', borderRadius: '12px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', ...s({ fontWeight: 700, fontSize: '1rem' }) }} data-testid="place-order-btn">
                    <CreditCard size={18} /> Proceed to Pay ₹{finalTotal.toFixed(0)}
                  </button>
                  <button onClick={() => setStep('cart')} style={{ background: 'none', border: 'none', color: '#8B7D74', cursor: 'pointer', ...s({ fontSize: '0.875rem' }) }}>← Back to Cart</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mock Payment Modal */}
      {paymentModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '24px' }} data-testid="payment-modal">
          <div style={{ background: '#140D0A', border: '1px solid #2A1C14', borderRadius: '20px', padding: '36px', width: '100%', maxWidth: '420px', position: 'relative' }}>
            <button onClick={() => setPaymentModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#8B7D74" /></button>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <CreditCard size={40} color="#C5832B" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#FDF8F5', fontSize: '1.4rem', marginBottom: '4px' }}>Secure Payment</h3>
              <p style={{ ...s({ color: '#8B7D74', fontSize: '0.9rem' }) }}>Demo Mode — No real charges</p>
            </div>
            <div style={{ background: '#1C130E', border: '1px solid #2A1C14', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              {[['Order Total', `₹${finalTotal.toFixed(0)}`], ['Payment Method', 'UPI / Card'], ['Status', 'Secure Demo']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ ...s({ color: '#8B7D74', fontSize: '0.875rem' }) }}>{k}</span>
                  <span style={{ ...s({ color: '#FDF8F5', fontWeight: 600 }) }}>{v}</span>
                </div>
              ))}
            </div>
            <button onClick={handlePayment} disabled={placing} style={{ width: '100%', background: placing ? '#8B7D74' : '#C5832B', color: '#fff', padding: '16px', borderRadius: '12px', border: 'none', cursor: placing ? 'not-allowed' : 'pointer', ...s({ fontWeight: 700, fontSize: '1rem' }) }} data-testid="confirm-payment-btn">
              {placing ? 'Processing...' : `Pay ₹${finalTotal.toFixed(0)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
