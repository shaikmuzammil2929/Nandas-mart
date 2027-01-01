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
  Bell,
  Home,
  History,
  ShoppingBag,
  Search,
  ChevronRight,
  Bike,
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
  const [activeTab, setActiveTab] = useState('home');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loginError, setLoginError] = useState('');

  const handlePartnerLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const uid = userId.trim();
    const pw = password;
    if (!uid || !pw) {
      setLoginError('Enter Delivery User ID / Phone and Password');
      return;
    }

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
          [...stored, ...allUsers].forEach((u) => {
            if (u?.id) map.set(u.id, u);
          });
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
              <Truck size={14} /> Delivery Executive Portal
            </span>
          </div>

          <h1 className="nm-deliv-title">Delivery Partner Login</h1>
          <p className="nm-deliv-sub">
            Sign in with the Phone Number / User ID &amp; Password created by Nandas Mart Admin
          </p>

          <form onSubmit={handlePartnerLogin} className="nm-deliv-form">
            <label className="nm-deliv-label">
              <span>Phone Number or Partner ID</span>
              <div className="nm-input-wrap">
                <User size={16} className="nm-input-icon" />
                <input
                  required
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="e.g. 9876511223 or DEL-101"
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

  const isPickUp = (st) => st === 'Pending' || st === 'Processing';
  const isTransit = (st) => st === 'Shipped' || st === 'Out for Delivery';
  const isDelivered = (st) => st === 'Delivered';

  const toPickUpCount = orders.filter((o) => isPickUp(o.status)).length;
  const transitCount = orders.filter((o) => isTransit(o.status)).length;
  const deliveredCount = orders.filter((o) => isDelivered(o.status)).length;

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      String(o.id).toLowerCase().includes(q) ||
      String(o.customer || '').toLowerCase().includes(q) ||
      String(o.location || '').toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (activeTab === 'history') return isDelivered(o.status);
    if (statusFilter === 'All') return true;
    if (statusFilter === 'To Pick Up') return isPickUp(o.status);
    if (statusFilter === 'In Transit') return isTransit(o.status);
    if (statusFilter === 'Delivered') return isDelivered(o.status);
    return o.status === statusFilter;
  });

  const renderOrderCard = (order) => {
    const st = order.status || 'Pending';
    const cardType = isDelivered(st) ? 'delivered' : isTransit(st) ? 'transit' : 'pickup';
    const itemCount = Array.isArray(order.items)
      ? order.items.reduce((s, i) => s + Number(i.qty || 1), 0)
      : 1;

    return (
      <div key={order.id} className={`nm-dx-order-card ${cardType}`}>
        <div className="nm-dx-order-top">
          <div className={`nm-dx-bag-icon ${cardType}`}>
            <ShoppingBag size={17} />
          </div>
          <div className="nm-dx-order-meta">
            <strong>Order #{order.id}</strong>
            <span>
              {itemCount} {itemCount === 1 ? 'Item' : 'Items'} &bull; {order.total || `₹${order.amount || 0}`}
            </span>
          </div>
          <span className={`nm-dx-status-pill ${cardType}`}>
            {cardType === 'pickup' && <Package size={12} />}
            {cardType === 'transit' && <Truck size={12} />}
            {cardType === 'delivered' && <CheckCircle2 size={12} />}
            {cardType === 'pickup' ? 'To Pick Up' : cardType === 'transit' ? 'In Transit' : 'Delivered'}
          </span>
          <ChevronRight size={16} color="#9ca3af" />
        </div>

        <div className="nm-dx-order-bottom">
          <div className="nm-dx-cust-info">
            <div>
              <User size={13} color="#4b5563" /> <strong>{order.customer || 'Customer'}</strong>
            </div>
            <div>
              <MapPin size={13} color="#4b5563" /> <span>{order.location || 'Hyderabad'}</span>
            </div>
          </div>

          <div className="nm-dx-order-actions">
            <a href={`tel:${order.phone || ''}`} className="nm-dx-call-btn" aria-label="Call customer">
              <Phone size={15} />
            </a>
            {cardType === 'pickup' && (
              <button
                type="button"
                className="nm-dx-act-btn pickup"
                onClick={() => onUpdateOrderStatus(order.id, 'Out for Delivery', loggedInPartner)}
              >
                Pick Up Order
              </button>
            )}
            {cardType === 'transit' && (
              <button
                type="button"
                className="nm-dx-act-btn delivered"
                onClick={() => onUpdateOrderStatus(order.id, 'Delivered', loggedInPartner)}
              >
                Mark as Delivered
              </button>
            )}
            {cardType === 'delivered' && (
              <span className="nm-dx-done-chip">
                <CheckCircle2 size={13} /> Delivered
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="nm-dx-shell">
      {/* Curved Dark-Green Delivery Executive Header matching image copy 45 & 46 */}
      <header className="nm-dx-header">
        <div className="nm-dx-head-top">
          <div className="nm-dx-brand">
            <div className="nm-dx-logo-box">
              <img src="/images/logo.png" alt="Nandas Mart" />
            </div>
            <div>
              <h1>{activeTab === 'deliveries' ? 'My Deliveries' : 'Delivery Executive Panel'}</h1>
              <p>Nandas Mart Delivery Partner</p>
            </div>
          </div>

          <div className="nm-dx-head-icons">
            <button type="button" className="nm-dx-icon-btn" onClick={() => onShowToast?.('No new alerts')}>
              <Bell size={18} />
              {toPickUpCount > 0 && <span className="nm-dx-dot" />}
            </button>
            <button type="button" className="nm-dx-icon-btn" onClick={handleLogout} aria-label="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {activeTab === 'home' && (
          <div className="nm-dx-hero-row">
            <div className="nm-dx-avatar">
              <User size={24} color="#0A4D1A" />
              <span className="nm-dx-online-dot" />
            </div>
            <div className="nm-dx-exec-info">
              <div className="nm-dx-hi">Hi, {loggedInPartner.name} 👋</div>
              <div className="nm-dx-role">
                <Bike size={13} /> Delivery Executive
              </div>
              <div className="nm-dx-zone">
                <MapPin size={12} /> {loggedInPartner.zone || 'Hyderabad West'}
              </div>
            </div>
            <img src="/images/orders-hero.png" alt="" className="nm-dx-scooter-art" />
          </div>
        )}
      </header>

      <main className="nm-dx-main">
        {activeTab === 'home' && (
          <>
            {/* 3 Tinted KPI Cards */}
            <div className="nm-dx-kpi-grid">
              <button type="button" className="nm-dx-kpi pink" onClick={() => { setActiveTab('deliveries'); setStatusFilter('To Pick Up'); }}>
                <Package size={20} color="#880E1F" />
                <strong>{toPickUpCount}</strong>
                <span>To Pick Up</span>
              </button>
              <button type="button" className="nm-dx-kpi amber" onClick={() => { setActiveTab('deliveries'); setStatusFilter('In Transit'); }}>
                <Truck size={20} color="#1B8A2F" />
                <strong>{transitCount}</strong>
                <span>In Transit</span>
              </button>
              <button type="button" className="nm-dx-kpi mint" onClick={() => { setActiveTab('deliveries'); setStatusFilter('Delivered'); }}>
                <CheckCircle2 size={20} color="#0A4D1A" />
                <strong>{deliveredCount}</strong>
                <span>Delivered</span>
              </button>
            </div>

            {/* Filter Pills */}
            <div className="nm-dx-pills">
              {['All', 'To Pick Up', 'In Transit', 'Delivered'].map((pill) => (
                <button
                  key={pill}
                  type="button"
                  className={`nm-dx-pill ${statusFilter === pill ? 'active' : ''}`}
                  onClick={() => setStatusFilter(pill)}
                >
                  {pill}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="nm-dx-empty-card">
                <Package size={44} color="#1B8A2F" />
                <h3>No Orders in &ldquo;{statusFilter}&rdquo; Status</h3>
                <p>You don&apos;t have any delivery orders right now.</p>
              </div>
            ) : (
              <div className="nm-dx-list">{filteredOrders.map(renderOrderCard)}</div>
            )}
          </>
        )}

        {activeTab === 'deliveries' && (
          <>
            <div className="nm-dx-search-wrap">
              <Search size={17} color="#6b7280" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID, Customer or Area"
              />
            </div>

            <div className="nm-dx-pills">
              {[
                { id: 'All', label: `All (${orders.length})` },
                { id: 'To Pick Up', label: `To Pick Up (${toPickUpCount})` },
                { id: 'In Transit', label: `In Transit (${transitCount})` },
                { id: 'Delivered', label: `Delivered (${deliveredCount})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className={`nm-dx-pill ${statusFilter === pill.id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="nm-dx-empty-card">
                <Package size={40} color="#1B8A2F" />
                <h3>No Matching Deliveries</h3>
                <p>New orders placed by customers will appear here automatically.</p>
              </div>
            ) : (
              <div className="nm-dx-list">{filteredOrders.map(renderOrderCard)}</div>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <>
            <h2 className="nm-dx-sec-title">Completed Deliveries ({deliveredCount})</h2>
            {filteredOrders.length === 0 ? (
              <div className="nm-dx-empty-card">
                <Clock size={40} color="#1B8A2F" />
                <h3>No Completed Deliveries Yet</h3>
                <p>Orders you mark as Delivered will appear in your history.</p>
              </div>
            ) : (
              <div className="nm-dx-list">{filteredOrders.map(renderOrderCard)}</div>
            )}
          </>
        )}

        {activeTab === 'profile' && (
          <div className="nm-dx-profile-card">
            <div className="nm-dx-prof-head">
              <div className="nm-dx-avatar lg">
                <User size={30} color="#0A4D1A" />
              </div>
              <div>
                <h3>{loggedInPartner.name}</h3>
                <p>{loggedInPartner.userId} &bull; {loggedInPartner.zone || 'All Zones'}</p>
                <p>{loggedInPartner.phone}</p>
              </div>
            </div>
            <div className="nm-dx-prof-actions">
              <button type="button" className="nm-dx-act-btn delivered" onClick={onExitDelivery}>
                Back to Storefront
              </button>
              <button type="button" className="nm-dx-act-btn pickup" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Dark-Green Bottom Navigation Bar matching image copy 45 & 46 */}
      <nav className="nm-dx-bottom-nav" aria-label="Delivery Navigation">
        <button
          type="button"
          className={`nm-dx-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`nm-dx-nav-item ${activeTab === 'deliveries' ? 'active' : ''}`}
          onClick={() => setActiveTab('deliveries')}
        >
          <Bike size={20} />
          <span>My Deliveries</span>
        </button>
        <button
          type="button"
          className={`nm-dx-nav-item ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <History size={20} />
          <span>History</span>
        </button>
        <button
          type="button"
          className={`nm-dx-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={20} />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
