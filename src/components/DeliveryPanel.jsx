import { useState } from 'react';
import {
  Truck,
  Lock,
  User,
  LogOut,
  MapPin,
  Phone,
  Package,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { API_BASE } from '../utils/integrations';

export default function DeliveryPanel({
  orders = [],
  deliveryUsers = [],
  onUpdateOrderStatus,
  onExitDelivery,
  onShowToast,
}) {
  const [loggedInPartner, setLoggedInPartner] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_delivery_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loginError, setLoginError] = useState('');

  const handlePartnerLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const uid = userId.trim();
    const pw = password;
    if (!uid || !pw) {
      setLoginError('Enter Delivery User ID and Password');
      return;
    }

    // Check backend first if running, else check live synced deliveryUsers
    let matched = null;
    try {
      const res = await fetch(`${API_BASE}/api/delivery/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uid, password: pw }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.ok && json.user) matched = json.user;
      }
    } catch {
      // fallback to local synced deliveryUsers
    }

    if (!matched) {
      let allUsers = Array.isArray(deliveryUsers) ? deliveryUsers : [];
      try {
        const stored = JSON.parse(localStorage.getItem('nandas_mart_delivery_users') || '[]');
        if (Array.isArray(stored) && stored.length > 0) {
          const map = new Map();
          [...stored, ...allUsers].forEach((u) => { if (u?.id) map.set(u.id, u); });
          allUsers = Array.from(map.values());
        }
      } catch {
        // ignore
      }
      const uidDigits = uid.replace(/\D/g, '').slice(-10);
      matched = allUsers.find((u) => {
        if (u.active === false) return false;
        const uPhoneDigits = String(u.phone || '').replace(/\D/g, '').slice(-10);
        const uIdMatch = String(u.userId || '').trim().toLowerCase() === uid.toLowerCase();
        const phoneMatch = uidDigits.length >= 10 && uPhoneDigits === uidDigits;
        const exactPhoneMatch = String(u.phone || '').trim() === uid;
        const passMatch = String(u.password || '').trim() === String(pw).trim();
        return (uIdMatch || phoneMatch || exactPhoneMatch) && passMatch;
      });
    }

    if (!matched) {
      setLoginError('Invalid credentials. Contact Nandas Mart Admin for your Delivery ID & Password.');
      return;
    }

    setLoggedInPartner(matched);
    try {
      localStorage.setItem('nandas_mart_delivery_session', JSON.stringify(matched));
    } catch {
      // ignore
    }
    onShowToast?.(`Welcome, ${matched.name}!`);
  };

  const handleLogout = () => {
    setLoggedInPartner(null);
    try {
      localStorage.removeItem('nandas_mart_delivery_session');
    } catch {
      // ignore
    }
  };

  if (!loggedInPartner) {
    return (
      <div className="nm-deliv-login-wrap">
        <div className="nm-deliv-login-card">
          <div className="nm-deliv-brand-top">
            <img src="/images/logo.png" alt="Nandas Mart" style={{ height: 52 }} />
            <span className="nm-deliv-badge">
              <Truck size={14} /> Delivery Partner Portal
            </span>
          </div>

          <h1 className="nm-deliv-title">Delivery Partner Login</h1>
          <p className="nm-deliv-sub">
            Sign in with the User ID &amp; Password created by Nandas Mart Admin
          </p>

          <form onSubmit={handlePartnerLogin} className="nm-deliv-form">
            <label className="nm-deliv-label">
              <span>Partner User ID or Phone</span>
              <div className="nm-input-wrap">
                <User size={16} className="nm-input-icon" />
                <input
                  required
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. DEL-101 or phone number"
                  className="nm-input"
                />
              </div>
            </label>

            <label className="nm-deliv-label">
              <span>Password</span>
              <div className="nm-input-wrap">
                <Lock size={16} className="nm-input-icon" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter partner password"
                  className="nm-input"
                />
              </div>
            </label>

            {loginError && <div className="nm-deliv-error">{loginError}</div>}

            <button type="submit" className="nm-login-submit">
              <ShieldCheck size={17} />
              <span>Login to Delivery Panel</span>
            </button>
          </form>

          <button type="button" className="nm-deliv-back-link" onClick={onExitDelivery}>
            <ArrowLeft size={14} /> Back to Nandas Mart Store
          </button>
        </div>
      </div>
    );
  }

  const visibleOrders = orders.filter(
    (o) => statusFilter === 'All' || o.status === statusFilter
  );

  const pendingCount = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
  const transitCount = orders.filter((o) => o.status === 'Shipped' || o.status === 'Out for Delivery').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;

  return (
    <div className="nm-deliv-shell">
      <header className="nm-deliv-header">
        <div className="nm-deliv-head-left">
          <img src="/images/logo.png" alt="Nandas Mart" style={{ height: 38, background: '#fff', borderRadius: 8, padding: 2 }} />
          <div>
            <div className="nm-deliv-head-title">Delivery Partner Panel</div>
            <div className="nm-deliv-head-sub">
              {loggedInPartner.name} ({loggedInPartner.userId}) &bull; {loggedInPartner.zone || 'All Zones'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="nm-deliv-top-btn" onClick={onExitDelivery}>
            Store
          </button>
          <button type="button" className="nm-deliv-top-btn danger" onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      {/* KPI Strip */}
      <div className="nm-deliv-kpis">
        <div className="nm-deliv-kpi">
          <Clock size={18} color="#880E1F" />
          <strong>{pendingCount}</strong>
          <span>To Pick Up</span>
        </div>
        <div className="nm-deliv-kpi">
          <Truck size={18} color="#1B8A2F" />
          <strong>{transitCount}</strong>
          <span>In Transit</span>
        </div>
        <div className="nm-deliv-kpi">
          <CheckCircle2 size={18} color="#0A4D1A" />
          <strong>{deliveredCount}</strong>
          <span>Delivered</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="nm-deliv-tabs">
        {['All', 'Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'].map((st) => (
          <button
            key={st}
            type="button"
            className={`nm-subfilter-chip ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="nm-deliv-orders">
        {visibleOrders.length === 0 ? (
          <div className="nm-deliv-empty">
            <Package size={32} color="#1B8A2F" />
            <p>No orders in "{statusFilter}" status.</p>
          </div>
        ) : (
          visibleOrders.map((order) => (
            <div key={order.id} className="nm-deliv-order-card">
              <div className="nm-deliv-order-top">
                <div>
                  <strong className="nm-deliv-oid">Order #{order.id}</strong>
                  <div className="nm-deliv-odate">{order.date}</div>
                </div>
                <span className={`nm-deliv-status ${String(order.status).toLowerCase().replace(/\s+/g, '-')}`}>
                  {order.status}
                </span>
              </div>

              <div className="nm-deliv-cust-box">
                <div><strong>Customer:</strong> {order.customer || 'Customer'}</div>
                <div>
                  <Phone size={13} />{' '}
                  <a href={`tel:${order.phone || ''}`}>{order.phone || '+91 98765 43210'}</a>
                </div>
                <div>
                  <MapPin size={13} /> {order.location || 'Hyderabad'}
                </div>
                <div>
                  <strong>Payment:</strong> {order.payment || 'COD'} &bull;{' '}
                  <strong style={{ color: '#880E1F' }}>{order.total}</strong>
                </div>
              </div>

              {Array.isArray(order.items) && order.items.length > 0 && (
                <div className="nm-deliv-items">
                  {order.items.map((it, idx) => (
                    <span key={idx} className="nm-deliv-item-pill">
                      {it.name} &times; {it.qty}
                    </span>
                  ))}
                </div>
              )}

              <div className="nm-deliv-actions">
                <button
                  type="button"
                  className="nm-deliv-act-btn outline"
                  onClick={() => onUpdateOrderStatus(order.id, 'Shipped', loggedInPartner)}
                >
                  Picked Up
                </button>
                <button
                  type="button"
                  className="nm-deliv-act-btn transit"
                  onClick={() => onUpdateOrderStatus(order.id, 'Out for Delivery', loggedInPartner)}
                >
                  Out for Delivery
                </button>
                <button
                  type="button"
                  className="nm-deliv-act-btn done"
                  onClick={() => onUpdateOrderStatus(order.id, 'Delivered', loggedInPartner)}
                >
                  Mark Delivered
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
