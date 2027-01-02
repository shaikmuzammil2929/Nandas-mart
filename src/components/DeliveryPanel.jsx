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
  Star,
  Copy,
  FileText,
  Settings,
  HelpCircle,
  Info,
  Camera,
  Pencil,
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
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editZone, setEditZone] = useState('');
  const [profileModal, setProfileModal] = useState(null);
  const [appSettings, setAppSettings] = useState({
    soundAlerts: true,
    gpsTracking: true,
    autoRefresh: true,
  });
  const [documents, setDocuments] = useState([
    { id: 'doc-aadhaar', title: 'Aadhaar Card', docNo: 'XXXX-XXXX-4829', status: 'Verified', uploadedAt: 'Verified by Admin' },
    { id: 'doc-dl', title: 'Driving License (2-Wheeler)', docNo: 'TS09-2021-0048219', status: 'Verified', uploadedAt: 'Valid till 2031' },
    { id: 'doc-rc', title: 'Vehicle Registration (RC)', docNo: 'TS09-EV-7741', status: 'Verified', uploadedAt: 'Green Scooter' },
    { id: 'doc-pan', title: 'PAN Card', docNo: 'ABCDE1234F', status: 'Verified', uploadedAt: 'KYC Approved' },
  ]);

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
      {/* Curved Dark-Green Delivery Executive Header on ALL pages matching image copy 45, 46, 47 */}
      <header className="nm-dx-header">
        <img src="/images/delivery-scooter-hero.png" alt="" className="nm-dx-header-bg-art" aria-hidden="true" />
        <div className="nm-dx-header-grad" aria-hidden="true" />
        <div className="nm-dx-head-top">
          <div className="nm-dx-brand">
            <div className="nm-dx-logo-box">
              <img src="/images/logo.png" alt="Nandas Mart" />
            </div>
            <div>
              {activeTab === 'home' ? (
                <>
                  <h1>Delivery Executive Panel</h1>
                  <p>Nandas Mart Delivery Partner</p>
                </>
              ) : (
                <>
                  <h1 className="nm-dx-gold-title">
                    {activeTab === 'deliveries'
                      ? 'My Deliveries'
                      : activeTab === 'history'
                        ? 'Delivery History'
                        : 'My Profile'}
                  </h1>
                </>
              )}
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

        {activeTab === 'home' ? (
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
          </div>
        ) : (
          <div className="nm-dx-subhero-note">
            {activeTab === 'profile'
              ? 'Manage your account, details and preferences.'
              : activeTab === 'history'
                ? 'Review your completed & delivered orders.'
                : 'View, pick up and complete active customer deliveries.'}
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
          <div className="nm-dx-prof-wrap">
            {/* Top Executive Card matching image copy 47 (WITHOUT Total Earnings) */}
            <div className="nm-dx-profile-card">
              <div className="nm-dx-prof-top-row">
                <div className="nm-dx-avatar lg">
                  <User size={30} color="#0A4D1A" />
                  <span className="nm-dx-cam-badge" aria-hidden="true">
                    <Camera size={11} />
                  </span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <h3 className="nm-dx-prof-name">{loggedInPartner.name}</h3>
                    <button
                      type="button"
                      className="nm-dx-edit-pill"
                      onClick={() => {
                        setEditName(loggedInPartner.name || '');
                        setEditPhone(loggedInPartner.phone || '');
                        setEditZone(loggedInPartner.zone || '');
                        setEditingProfile((p) => !p);
                      }}
                    >
                      <Pencil size={11} /> Edit Profile
                    </button>
                  </div>
                  <span className="nm-dx-exec-pill">
                    <Bike size={12} /> Delivery Executive
                  </span>
                  <div className="nm-dx-id-row">
                    <span>ID: {loggedInPartner.userId}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(loggedInPartner.userId || '');
                        onShowToast?.('Partner ID copied!');
                      }}
                      aria-label="Copy Partner ID"
                    >
                      <Copy size={13} color="#1B8A2F" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 2-Column Stats (Total Deliveries & My Rating — Total Earnings removed as requested) */}
              {editingProfile && (
                <form
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '8px 0' }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const updated = {
                      ...loggedInPartner,
                      name: editName.trim() || loggedInPartner.name,
                      phone: editPhone.trim() || loggedInPartner.phone,
                      zone: editZone.trim() || loggedInPartner.zone,
                    };
                    setLoggedInPartner(updated);
                    try {
                      localStorage.setItem('nandas_mart_delivery_session', JSON.stringify(updated));
                    } catch { /* ignore */ }
                    setEditingProfile(false);
                    onShowToast?.('Profile updated!');
                  }}
                >
                  <input className="addr-input" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Full Name" />
                  <input className="addr-input" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="Mobile Number" />
                  <input className="addr-input" value={editZone} onChange={(e) => setEditZone(e.target.value)} placeholder="Delivery Zone" />
                  <button type="submit" className="nm-dx-act-btn delivered" style={{ borderRadius: 10 }}>
                    Save Changes
                  </button>
                </form>
              )}
              <div className="nm-dx-prof-stats">
                <div className="nm-dx-pstat green">
                  <Bike size={19} color="#1B8A2F" />
                  <span>Total Deliveries</span>
                  <strong>{deliveredCount}</strong>
                </div>
                <div className="nm-dx-pstat amber">
                  <Star size={19} fill="#F59E0B" color="#F59E0B" />
                  <span>My Rating</span>
                  <strong>4.8 ★</strong>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <h4 className="nm-dx-prof-sec-title">Personal Information</h4>
            <div className="nm-dx-info-card">
              <div className="nm-dx-info-row">
                <span className="nm-dx-info-lbl"><User size={15} color="#1B8A2F" /> Full Name</span>
                <strong>{loggedInPartner.name}</strong>
              </div>
              <div className="nm-dx-info-row">
                <span className="nm-dx-info-lbl"><Phone size={15} color="#1B8A2F" /> Mobile Number</span>
                <strong>{loggedInPartner.phone}</strong>
              </div>
              <div className="nm-dx-info-row">
                <span className="nm-dx-info-lbl"><ShieldCheck size={15} color="#1B8A2F" /> Partner ID</span>
                <strong>{loggedInPartner.userId}</strong>
              </div>
              <div className="nm-dx-info-row">
                <span className="nm-dx-info-lbl"><MapPin size={15} color="#1B8A2F" /> Location</span>
                <strong>{loggedInPartner.zone || 'Hyderabad West'}</strong>
              </div>
            </div>

            {/* Menu List (All Working Modals) */}
            <div className="nm-dx-menu-card">
              <button type="button" className="nm-dx-menu-row" onClick={() => setProfileModal('documents')}>
                <span className="nm-dx-menu-ic"><FileText size={16} /></span>
                <span className="nm-dx-menu-txt">My Documents</span>
                <span className="nm-dx-verified-pill"><CheckCircle2 size={12} /> Verified</span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
              <button type="button" className="nm-dx-menu-row" onClick={() => setProfileModal('notifications')}>
                <span className="nm-dx-menu-ic"><Bell size={16} /></span>
                <span className="nm-dx-menu-txt">Notifications</span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
              <button type="button" className="nm-dx-menu-row" onClick={() => setProfileModal('settings')}>
                <span className="nm-dx-menu-ic"><Settings size={16} /></span>
                <span className="nm-dx-menu-txt">App Settings</span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
              <button type="button" className="nm-dx-menu-row" onClick={() => setProfileModal('support')}>
                <span className="nm-dx-menu-ic"><HelpCircle size={16} /></span>
                <span className="nm-dx-menu-txt">Help &amp; Support</span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
              <button type="button" className="nm-dx-menu-row" onClick={onExitDelivery}>
                <span className="nm-dx-menu-ic"><Info size={16} /></span>
                <span className="nm-dx-menu-txt">About Nandas Mart (Storefront)</span>
                <ChevronRight size={16} color="#9ca3af" />
              </button>
            </div>

            <button type="button" className="nm-dx-logout-btn" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </main>

      {/* Working Profile Modals (Documents, Notifications, Settings, Support) */}
      {profileModal && (
        <div className="modal-backdrop" onClick={() => setProfileModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {profileModal === 'documents' && 'My Required Documents (KYC)'}
                {profileModal === 'notifications' && 'Delivery Notifications'}
                {profileModal === 'settings' && 'App Settings'}
                {profileModal === 'support' && 'Partner Help & Support'}
              </div>
              <button type="button" onClick={() => setProfileModal(null)} style={{ fontWeight: 700, color: '#880E1F' }}>
                Close
              </button>
            </div>

            {profileModal === 'documents' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid #D9ECD0',
                      background: '#F7FBF4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0A4D1A' }}>{doc.title}</div>
                      <div style={{ fontSize: 12, color: '#374151' }}>No: {doc.docNo}</div>
                      <div style={{ fontSize: 11, color: '#6b7280' }}>{doc.uploadedAt}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <span className="nm-dx-verified-pill">
                        <CheckCircle2 size={12} /> {doc.status}
                      </span>
                      <label style={{ fontSize: 11, fontWeight: 700, color: '#880E1F', cursor: 'pointer' }}>
                        Update File
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setDocuments((prev) =>
                              prev.map((d) =>
                                d.id === doc.id ? { ...d, uploadedAt: `Updated: ${f.name}`, status: 'Verified' } : d
                              )
                            );
                            onShowToast?.(`${doc.title} updated!`);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {profileModal === 'notifications' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, background: '#E9F5E3', fontSize: 13 }}>
                  <strong>Active Pickups:</strong> {toPickUpCount} order(s) waiting for pickup.
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: '#FDF2F2', fontSize: 13 }}>
                  <strong>In Transit:</strong> {transitCount} order(s) currently out for delivery.
                </div>
              </div>
            )}

            {profileModal === 'settings' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { key: 'soundAlerts', label: 'New Order Sound Alerts' },
                  { key: 'gpsTracking', label: 'Live GPS Location Sharing' },
                  { key: 'autoRefresh', label: 'Auto-Refresh Deliveries (3.5s)' },
                ].map((opt) => (
                  <div
                    key={opt.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: '1px solid #e5e7eb',
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{opt.label}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAppSettings((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))
                      }
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: appSettings[opt.key] ? '#1B8A2F' : '#9ca3af',
                        color: '#ffffff',
                      }}
                    >
                      {appSettings[opt.key] ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {profileModal === 'support' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ padding: 12, borderRadius: 12, background: '#F7FBF4', border: '1px solid #D9ECD0' }}>
                  <div><strong>Nandas Mart Dispatch Desk</strong></div>
                  <div style={{ marginTop: 4 }}>Phone: <a href="tel:+919876543210" style={{ color: '#1B8A2F', fontWeight: 700 }}>+91 98765 43210</a></div>
                  <div>Email: support@nandasmart.in</div>
                </div>
                <a
                  href="tel:+919876543210"
                  className="nm-dx-act-btn delivered"
                  style={{ textAlign: 'center', textDecoration: 'none', padding: '10px' }}
                >
                  Call Dispatch Support
                </a>
              </div>
            )}
          </div>
        </div>
      )}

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
