import { useEffect, useRef, useState } from 'react';
import {
  X,
  Check,
  Trash2,
  MapPin,
  ChevronDown,
  Tag,
  Coins,
  Headphones,
  FileText,
  ShieldCheck,
  LogOut,
  ShoppingCart,
  Home,
  ShoppingBag,
  Info,
  ChevronRight,
  Package,
  LayoutGrid,
  MapPinned,
  LifeBuoy,
  Bell,
  Shield,
} from 'lucide-react';
import './admin.css';
import SplashScreen from './components/SplashScreen';
import GlobalHeader from './components/GlobalHeader';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import CategoriesView from './components/CategoriesView';
import ShopView from './components/ShopView';
import OrdersView from './components/OrdersView';
import AccountView from './components/AccountView';
import ProductDetailView from './components/ProductDetailView';
import LoginView from './components/LoginView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import AddressView from './components/AddressView';
import SupportView from './components/SupportView';
import AdminPanel from './components/AdminPanel';
import DeliveryPanel from './components/DeliveryPanel';
import CheckoutView from './components/CheckoutView';
import {
  openRazorpayPayment,
  fetchServerStore,
  saveServerStore,
} from './utils/integrations';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  BUSINESS_INFO,
  DEFAULT_REVIEWS,
  DELIVERY_LOCATIONS,
  INITIAL_ORDERS,
  PRODUCTS,
  SAVED_ADDRESSES,
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [returnTabAfterLogin, setReturnTabAfterLogin] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    try {
      return localStorage.getItem('nandas_mart_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [location, setLocation] = useState(DELIVERY_LOCATIONS[0]);
  const [wishlist, setWishlist] = useState(['urea-50kg', 'dap-50kg', 'npk-50kg', 'insecticide-1l']);
  const [cart, setCart] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Kharif Season Offer: ₹50 OFF',
      body: 'Use code HARVEST50 on orders above ₹1,000 for fertilizers & crop seeds.',
      time: '10m ago',
      unread: true,
    },
    {
      id: 'notif-2',
      title: 'Order #NM10465 Shipped',
      body: 'Your NPK Fertilizer (50 Kg) bag has been dispatched from Tellapur Agri Hub.',
      time: '2h ago',
      unread: true,
    },
  ]);
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_v5_products');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  });
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_v5_categories');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : ALL_CATEGORIES;
    } catch {
      return ALL_CATEGORIES;
    }
  });
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_v6_orders');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_customers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_payments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_reviews');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && parsed.length > 0 ? parsed : DEFAULT_REVIEWS;
    } catch {
      return DEFAULT_REVIEWS;
    }
  });
  const [addresses, setAddresses] = useState(SAVED_ADDRESSES);
  const [defaultAddressId, setDefaultAddressId] = useState(SAVED_ADDRESSES[0]?.id || 'addr-1');
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_tickets');
      return saved
        ? JSON.parse(saved)
        : [{ id: 'TKT-1042', subject: 'Delivery timing enquiry', status: 'Resolved', answer: 'Morning slot confirmed between 9 AM – 12 PM.' }];
    } catch {
      return [{ id: 'TKT-1042', subject: 'Delivery timing enquiry', status: 'Resolved', answer: 'Morning slot confirmed between 9 AM – 12 PM.' }];
    }
  });
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      announcementText:
        'AGRI PRODUCTS • SOIL & PLANT HEALTH • FARM SOLUTIONS • Use Code NANDAS20 for ₹20 OFF • Authentic Fertilizers, Pesticides & Seeds',
      logo: '/images/logo.png',
      heroImage: '/images/hero-bg.png',
      heroTitleGreen: 'Complete',
      heroTitleBrown: 'for Higher Yields',
      heroSubtitle: 'Healthy Soil • Stronger Plants • Better Harvest',
      footerAddress: BUSINESS_INFO.address,
      supportEmail: BUSINESS_INFO.email,
      instagram: BUSINESS_INFO.socials.instagram,
      facebook: BUSINESS_INFO.socials.facebook,
      youtube: BUSINESS_INFO.socials.youtube,
      whatsapp: BUSINESS_INFO.socials.whatsapp,
      privacyPolicy:
        'We only collect your delivery address and phone number to fulfill genuine agri-input deliveries and order updates. Your payment details are encrypted and never stored on our servers.',
      termsConditions:
        'All fertilizers, pesticides, seeds, and equipment sold on Nandas Mart are 100% genuine and sourced from authorized agricultural manufacturers. Orders placed before 4 PM qualify for same-day dispatch.',
      refundPolicy:
        'If any product arrives damaged or sealed-tampered, contact Nandas Mart within 24 hours of delivery for an instant replacement or full refund within 3–5 business days.',
    };
  });
  const [deliveryUsers, setDeliveryUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_delivery_users');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : [
            {
              id: 'del-1',
              name: 'Ravi Kumar',
              userId: 'DEL-101',
              phone: '+91 98765 11223',
              password: 'Del@123',
              zone: 'Tellapur',
              active: true,
              createdAt: '31 Dec 2026',
            },
          ];
    } catch {
      return [];
    }
  });
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    const savedAvatar = localStorage.getItem('nandas_mart_avatar');
    return {
      name: 'Ramesh Nanda',
      email: 'farmer@nandasmart.in',
      phone: '+91 98765 43210',
      avatar: savedAvatar || '/images/logo.png',
    };
  });
  const lastRemoteSyncRef = useRef(0);
  const [isDeliveryMode, setIsDeliveryMode] = useState(
    () =>
      window.location.pathname.toLowerCase().startsWith('/delivery') ||
      window.location.hash === '#delivery'
  );
  const [modal, setModal] = useState(null);
  const [activeOrderModal, setActiveOrderModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [cartBump, setCartBump] = useState(false);
  const [splashState, setSplashState] = useState('visible');
  const [isAdminMode, setIsAdminMode] = useState(
    () =>
      window.location.pathname.toLowerCase().startsWith('/admin') ||
      window.location.pathname.toLowerCase().startsWith('/staff') ||
      window.location.hash === '#admin' ||
      window.location.hash === '#staff'
  );
  const initialAdminSection =
    window.location.pathname.toLowerCase().startsWith('/staff') ||
    window.location.hash === '#staff'
      ? 'staff'
      : 'dashboard';

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashState('fading'), 3200);
    const hideTimer = setTimeout(() => setSplashState('hidden'), 3600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    if (splashState !== 'hidden') return undefined;

    const container = document.querySelector('.main-content');
    const targets = document.querySelectorAll(
      '.quick-cat-card, .product-card, .pd-rel-card, .trust-item, .catering-banner, .purity-section, .about-card, .contact-info-card, .contact-form-card, .order-card, .category-card, .rev-card, .faq-item, .section-header'
    );
    if (!targets.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          } else if (entry.boundingClientRect.top > 0) {
            // Reset below-fold items so scrolling back down replays the heavy scroll animation
            entry.target.classList.remove('is-visible');
          }
        });
      },
      { root: container || null, threshold: 0.08 }
    );

    targets.forEach((el, idx) => {
      el.classList.remove('is-visible');
      el.classList.add('reveal-on-scroll');
      el.style.setProperty('--reveal-delay', `${(idx % 6) * 70}ms`);
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [splashState, activeTab, selectedCategory, selectedProduct, isLoggedIn]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleRaiseTicket = (subject) => {
    const newId = `TKT-${Math.floor(1043 + Math.random() * 900)}`;
    const next = [{ id: newId, subject, status: 'Open', answer: '' }, ...tickets];
    setTickets(next);
    try {
      localStorage.setItem('nandas_mart_tickets', JSON.stringify(next));
    } catch {
      // ignore
    }
    syncStoreNow({ tickets: next });
    return newId;
  };

  const handleResolveTicket = (id, answer) => {
    const next = tickets.map((t) =>
      t.id === id ? { ...t, status: 'Resolved', answer } : t
    );
    setTickets(next);
    try {
      localStorage.setItem('nandas_mart_tickets', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleUpdateSettings = (nextSettings) => {
    setSiteSettings(nextSettings);
    try {
      localStorage.setItem('nandas_mart_settings', JSON.stringify(nextSettings));
    } catch {
      // ignore
    }
  };

  const handleBookCatering = (booking) => {
    setCateringBookings((prev) => [booking, ...prev]);
    showToast(`Catering #${booking.id} booked with advance!`);
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleChangeAvatar = (dataUrl) => {
    setProfile((prev) => ({ ...prev, avatar: dataUrl }));
    try {
      localStorage.setItem('nandas_mart_avatar', dataUrl);
    } catch {
      // Ignore storage quota errors
    }
    showToast('Profile picture updated!');
  };

  const handleToggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitReview = ({ name, rating, comment }) => {
    const newReview = {
      id: `rev-${Date.now()}`,
      name,
      rating,
      comment,
      status: 'approved',
    };
    setReviews((prev) => {
      const updated = [newReview, ...prev];
      try {
        localStorage.setItem('nandas_mart_reviews', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    showToast('Thank you! Your review has been published.');
  };

  const triggerCartBump = () => {
    setCartBump(true);
    setTimeout(() => setCartBump(false), 550);
  };

  const handleAddToCart = (product, qty = 1) => {
    if (!isLoggedIn) {
      setShowAuthModal(true);
      showToast('Please login to add items to cart');
      return;
    }
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.weight === product.weight
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.weight === product.weight
            ? { ...item, qty: item.qty + qty }
            : item
        );
      }
      return [...prev, { ...product, qty }];
    });
    triggerCartBump();
    showToast(`${product.name} (${product.weight}) added to cart`);
  };

  const handleAddMultipleToCart = (entries) => {
    if (!entries.length) return;
    setCart((prev) => {
      const next = [...prev];
      entries.forEach(({ product, qty }) => {
        const idx = next.findIndex(
          (item) => item.id === product.id && item.weight === product.weight
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        } else {
          next.push({ ...product, qty });
        }
      });
      return next;
    });
    triggerCartBump();
    showToast(`${entries.length} products added to cart!`);
  };

  const handleUpdateCartQty = (key, delta) => {
    setCart((prev) =>
      prev.map((item) =>
        `${item.id}__${item.weight}` === key
          ? { ...item, qty: Math.max(1, item.qty + delta) }
          : item
      )
    );
  };

  const handleSaveAddress = (newAddr, makeDefault) => {
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === newAddr.id);
      return exists
        ? prev.map((a) => (a.id === newAddr.id ? newAddr : a))
        : [newAddr, ...prev];
    });
    if (makeDefault) {
      setDefaultAddressId(newAddr.id);
      setLocation(newAddr.address);
    }
  };

  const handleDeleteAddress = (id) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (id === defaultAddressId && next[0]) {
        setDefaultAddressId(next[0].id);
        setLocation(next[0].address);
      }
      return next;
    });
    showToast('Address removed');
  };

  const handleLogin = (payload) => {
    if (payload && typeof payload === 'object') {
      const idStr = String(payload.identifier || payload.email || '').trim().toLowerCase();
      if (idStr === 'admin@nandasmart.in') {
        if (payload.mode === 'password' && payload.password && payload.password !== 'Admin@123') {
          showToast('Invalid admin password. Use Admin@123');
          return;
        }
        setIsLoggedIn(true);
        setIsAdminMode(true);
        try {
          localStorage.setItem('nandas_mart_logged_in', 'true');
        } catch { /* ignore */ }
        showToast('Welcome to Nandas Mart Admin Panel!');
        return;
      }

      setIsLoggedIn(true);
      try {
        localStorage.setItem('nandas_mart_logged_in', 'true');
      } catch { /* ignore */ }

      setProfile((p) => ({
        ...p,
        name: payload.name || (idStr.includes('@') ? idStr.split('@')[0] : p.name),
        email: payload.email || (idStr.includes('@') ? idStr : p.email),
        phone: payload.phone || (!idStr.includes('@') && idStr ? idStr : p.phone),
        avatar: payload.avatar || p.avatar,
      }));
      if (returnTabAfterLogin) {
        setActiveTab(returnTabAfterLogin);
        setReturnTabAfterLogin(null);
      }
      setShowAuthModal(false);
      showToast(`Welcome, ${payload.name || 'to Nandas Mart'}!`);
      return;
    }

    setIsLoggedIn(true);
    try {
      localStorage.setItem('nandas_mart_logged_in', 'true');
    } catch { /* ignore */ }
    const identifier = String(payload || '');
    if (identifier.includes('@')) {
      setProfile((p) => ({ ...p, email: identifier }));
    } else if (identifier) {
      setProfile((p) => ({ ...p, phone: identifier }));
    }
    if (returnTabAfterLogin) {
      setActiveTab(returnTabAfterLogin);
      setReturnTabAfterLogin(null);
    }
    setShowAuthModal(false);
    showToast('Logged in successfully!');
  };

  const handleOpenProduct = (product) => {
    setSelectedProduct(product);
  };

  const commitOrderAfterPayment = (itemsList, totalPayable, rzpRes) => {
    const orderId = `NM${Math.floor(10000 + Math.random() * 89999)}`;
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const payId = rzpRes?.payment_id || `NM-PAY-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: orderId,
      customer: profile.name || 'Customer',
      phone: profile.phone || '+91 98765 43210',
      email: profile.email || 'farmer@nandasmart.in',
      location,
      date: nowStr,
      status: 'Pending',
      payment: rzpRes?.method || 'COD / UPI',
      paymentRef: payId,
      amount: totalPayable,
      items: itemsList.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, image: i.image })),
      mainImage: itemsList[0]?.image || '/images/prod-urea.png',
      thumbs: itemsList.slice(1, 4).map((i) => i.image),
      extraCount: Math.max(0, itemsList.length - 4),
      total: `₹${totalPayable}`,
      subtitle: `(${itemsList.reduce((s, i) => s + i.qty, 0)} Items)`,
      actionLabel: 'Order Details',
      actionIcon: 'clock',
    };
    const nextOrders = [newOrder, ...orders];
    const nextPayments = [newPayment, ...payments];
    let nextCustomers;
    const idx = customers.findIndex((c) => c.phone === profile.phone || c.email === profile.email);
    if (idx >= 0) {
      nextCustomers = [...customers];
      const prevOrders = Number(nextCustomers[idx].orders || 0) + 1;
      const prevSpent = Number(String(nextCustomers[idx].spent || '0').replace(/[^0-9.]/g, '')) || 0;
      nextCustomers[idx] = {
        ...nextCustomers[idx],
        orders: prevOrders,
        spent: `₹${(prevSpent + totalPayable).toLocaleString('en-IN')}`,
        type: prevOrders >= 3 ? 'Loyal' : 'Returning',
        lastOrder: nowStr,
      };
    } else {
      nextCustomers = [
        {
          id: `cust-${Date.now()}`,
          title: profile.name || 'Customer',
          phone: profile.phone || '+91 98765 43210',
          email: profile.email || 'farmer@nandasmart.in',
          orders: 1,
          spent: `₹${totalPayable.toLocaleString('en-IN')}`,
          type: 'New',
          lastOrder: nowStr,
          active: true,
          image: profile.avatar || '/images/logo.png',
        },
        ...customers,
      ];
    }

    setOrders(nextOrders);
    setPayments(nextPayments);
    setCustomers(nextCustomers);
    try {
      localStorage.setItem('nandas_mart_v6_orders', JSON.stringify(nextOrders));
      localStorage.setItem('nandas_mart_payments', JSON.stringify(nextPayments));
      localStorage.setItem('nandas_mart_customers', JSON.stringify(nextCustomers));
    } catch { /* ignore */ }
    syncStoreNow({ orders: nextOrders, payments: nextPayments, customers: nextCustomers });
    return orderId;
  };

  const handleBuyNow = (product, qty = 1) => {
    if (!isLoggedIn) {
      setSelectedProduct(null);
      setActiveTab('account');
      showToast('Please login first to place an order');
      return;
    }
    const totalPayable = product.price * qty;
    openRazorpayPayment({
      amount: totalPayable,
      customerName: profile.name,
      customerEmail: profile.email,
      customerPhone: profile.phone,
      description: `${product.name} (${qty})`,
      onSuccess: (rzpRes) => {
        const orderId = commitOrderAfterPayment([{ ...product, qty }], totalPayable, rzpRes);
        setSelectedProduct(null);
        setActiveTab('orders');
        showToast(`Payment successful! Order #${orderId} placed.`);
      },
      onFailure: (msg) => showToast(msg || 'Payment cancelled'),
    });
  };

  const handlePlaceCartOrder = () => {
    if (cart.length === 0) return;
    if (!isLoggedIn) {
      setModal(null);
      setSelectedProduct(null);
      setActiveTab('account');
      showToast('Please login first to place an order');
      return;
    }
    const totalPayable = cart.reduce((s, i) => s + i.price * i.qty, 0);
    openRazorpayPayment({
      amount: totalPayable,
      customerName: profile.name,
      customerEmail: profile.email,
      customerPhone: profile.phone,
      description: `Nandas Mart Order (${cart.length} items)`,
      onSuccess: (rzpRes) => {
        const orderId = commitOrderAfterPayment(cart, totalPayable, rzpRes);
        setCart([]);
        setModal(null);
        setActiveTab('orders');
        showToast(`Payment successful! Order #${orderId} confirmed.`);
      },
      onFailure: (msg) => showToast(msg || 'Payment cancelled'),
    });
  };

  const handleSelectCategory = (catId) => {
    setSelectedProduct(null);
    setSelectedCategory(catId);
    setActiveTab('shop');
  };

  const handleNavigate = (tab) => {
    setSelectedProduct(null);
    setActiveTab(tab);
  };

  const handleOrderAction = (order) => {
    if (order.actionLabel === 'Buy Again') {
      handleAddToCart(PRODUCTS[0], 1);
      setActiveTab('shop');
    } else {
      setActiveOrderModal(order);
      setModal('orderDetail');
    }
  };

  const searchResults = products.filter((p) =>
    p.active !== false && p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  useEffect(() => {
    try {
      localStorage.setItem('nandas_mart_v5_products', JSON.stringify(products));
      localStorage.setItem('nandas_mart_v5_categories', JSON.stringify(categories));
      localStorage.setItem('nandas_mart_v6_orders', JSON.stringify(orders));
      localStorage.setItem('nandas_mart_customers', JSON.stringify(customers));
      localStorage.setItem('nandas_mart_payments', JSON.stringify(payments));
      localStorage.setItem('nandas_mart_delivery_users', JSON.stringify(deliveryUsers));
      localStorage.setItem('nandas_mart_profile', JSON.stringify(profile));
    } catch { /* ignore */ }
  }, [products, categories, orders, customers, payments, deliveryUsers, profile]);

  const syncStoreNow = (overrides = {}) => {
    saveServerStore({
      products,
      categories,
      orders,
      customers,
      payments,
      tickets,
      reviews,
      siteSettings,
      deliveryUsers,
      ...overrides,
    });
  };

  useEffect(() => {
    let mounted = true;
    const pullStore = async () => {
      const remote = await fetchServerStore();
      if (!mounted || !remote) return;
      if (remote.updatedAt && remote.updatedAt <= lastRemoteSyncRef.current) return;
      if (remote.updatedAt) lastRemoteSyncRef.current = remote.updatedAt;
      if (Array.isArray(remote.products) && remote.products.length) setProducts(remote.products);
      if (Array.isArray(remote.categories) && remote.categories.length) setCategories(remote.categories);
      if (Array.isArray(remote.orders)) setOrders(remote.orders);
      if (Array.isArray(remote.customers)) setCustomers(remote.customers);
      if (Array.isArray(remote.payments)) setPayments(remote.payments);
      if (Array.isArray(remote.tickets)) setTickets(remote.tickets);
      if (Array.isArray(remote.reviews) && remote.reviews.length) setReviews(remote.reviews);
      if (Array.isArray(remote.deliveryUsers)) setDeliveryUsers(remote.deliveryUsers);
      if (remote.siteSettings) setSiteSettings((prev) => ({ ...prev, ...remote.siteSettings }));
    };
    pullStore();
    const timer = setInterval(pullStore, 3500);
    const onStorageSync = (e) => {
      if (!e.key || !e.newValue) return;
      try {
        if (e.key === 'nandas_mart_v6_orders') setOrders(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_v5_products') setProducts(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_v5_categories') setCategories(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_customers') setCustomers(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_payments') setPayments(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_tickets') setTickets(JSON.parse(e.newValue));
        if (e.key === 'nandas_mart_delivery_users') setDeliveryUsers(JSON.parse(e.newValue));
      } catch { /* ignore */ }
    };
    window.addEventListener('storage', onStorageSync);
    return () => {
      mounted = false;
      clearInterval(timer);
      window.removeEventListener('storage', onStorageSync);
    };
  }, []);

  if (isDeliveryMode) {
    return (
      <>
        <DeliveryPanel
          orders={orders}
          deliveryUsers={deliveryUsers}
          onUpdateOrderStatus={(orderId, newStatus, partner) => {
            const nextOrders = orders.map((o) =>
              o.id === orderId
                ? { ...o, status: newStatus, deliveryPartner: partner?.name || o.deliveryPartner }
                : o
            );
            setOrders(nextOrders);
            syncStoreNow({ orders: nextOrders });
            showToast(`Order #${orderId} marked as ${newStatus}`);
          }}
          onExitDelivery={() => {
            setIsDeliveryMode(false);
            window.history.replaceState(null, '', '/');
          }}
          onShowToast={showToast}
        />
        {toast && <div className="toast-banner">{toast}</div>}
      </>
    );
  }

  if (isAdminMode) {
    return (
      <>
        <AdminPanel
          initialSection={initialAdminSection}
          products={products}
          onUpdateProducts={(next) => {
            setProducts(next);
            syncStoreNow({ products: next });
          }}
          categories={categories}
          onUpdateCategories={(next) => {
            setCategories(next);
            syncStoreNow({ categories: next });
          }}
          orders={orders}
          onUpdateOrders={(next) => {
            setOrders(next);
            syncStoreNow({ orders: next });
          }}
          customers={customers}
          onUpdateCustomers={(next) => {
            setCustomers(next);
            syncStoreNow({ customers: next });
          }}
          payments={payments}
          reviews={reviews}
          tickets={tickets}
          onResolveTicket={(id, ans) => {
            handleResolveTicket(id, ans);
            const nextTickets = tickets.map((t) =>
              t.id === id ? { ...t, status: 'Resolved', answer: ans } : t
            );
            syncStoreNow({ tickets: nextTickets });
          }}
          deliveryUsers={deliveryUsers}
          onUpdateDeliveryUsers={(next) => {
            setDeliveryUsers(next);
            syncStoreNow({ deliveryUsers: next });
          }}
          siteSettings={siteSettings}
          onUpdateSettings={(next) => {
            handleUpdateSettings(next);
            syncStoreNow({ siteSettings: next });
          }}
          onExitAdmin={() => {
            setIsAdminMode(false);
            window.history.replaceState(null, '', '/');
          }}
          onShowToast={showToast}
        />
        {toast && <div className="toast-banner">{toast}</div>}
      </>
    );
  }

  if (splashState !== 'hidden') {
    return <SplashScreen fadingOut={splashState === 'fading'} />;
  }

  if (!isLoggedIn && (showAuthModal || activeTab === 'account' || activeTab === 'orders' || activeTab === 'addresses')) {
    return (
      <div className="app-shell app-shell-login">
        <LoginView
          onLogin={handleLogin}
          onBack={() => {
            setShowAuthModal(false);
            setReturnTabAfterLogin(null);
            setActiveTab('home');
          }}
          onShowToast={showToast}
        />
        {toast && <div className="toast-banner">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="app-shell">

      <GlobalHeader
        cartCount={isLoggedIn ? cartCount : 0}
        notificationCount={notifications.filter((n) => n.unread).length}
        logoSrc={siteSettings.logo}
        announcementText={siteSettings.announcementText}
        location={location}
        activeTab={activeTab}
        selectedCategory={selectedCategory}
        onOpenMenu={() => setModal('menu')}
        onOpenSearch={() => setModal('search')}
        onOpenNotifications={() => setModal('notifications')}
        onOpenLocation={() => setModal('location')}
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
        onOpenCart={() => {
          if (!isLoggedIn) {
            setShowAuthModal(true);
            showToast('Please login to view your cart');
            return;
          }
          setModal('cart');
        }}
        onLogoClick={() => handleNavigate('home')}
      />

      <main className="main-content">
        {selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
            onBuyNow={handleBuyNow}
            onSelectProduct={handleOpenProduct}
            onViewAll={() => handleNavigate('shop')}
          />
        ) : (
          <>
            {activeTab !== 'account' && (
              <button className="location-bar" onClick={() => setModal('location')}>
                <MapPin size={15} color="#3b7a1e" fill="#3b7a1e" stroke="#ffffff" strokeWidth={1.6} />
                <span>Deliver to {location}</span>
                <ChevronDown size={14} color="#3d3830" />
              </button>
            )}

            {activeTab === 'home' && (
              <HomeView
                products={products}
                categories={categories}
                wishlist={wishlist}
                reviews={reviews}
                siteSettings={siteSettings}
                onSubmitReview={handleSubmitReview}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSelectProduct={handleOpenProduct}
                onNavigate={handleNavigate}
                onSelectCategory={handleSelectCategory}
                onOpenSearch={() => setModal('search')}
                onOpenPolicy={(policyId) => setModal(policyId)}
              />
            )}

            {activeTab === 'about' && (
              <AboutView
                onNavigateShop={() => handleNavigate('shop')}
                onContactUs={() => handleNavigate('contact')}
              />
            )}

            {activeTab === 'contact' && (
              <ContactView onShowToast={showToast} />
            )}

            {activeTab === 'categories' && (
              <CategoriesView
                categories={categories}
                onSelectCategory={handleSelectCategory}
                onOpenCatering={() => handleSelectCategory('catering')}
              />
            )}

            {activeTab === 'shop' && (
              <ShopView
                products={products}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSelectProduct={handleOpenProduct}
              />
            )}

            {activeTab === 'orders' && (
              isLoggedIn ? (
                <OrdersView orders={orders} onOrderAction={handleOrderAction} />
              ) : (
                <LoginView onLogin={handleLogin} />
              )
            )}

            {activeTab === 'account' && (
              isLoggedIn ? (
                <AccountView
                  profile={profile}
                  ordersCount={orders.length}
                  wishlistCount={wishlist.length}
                  onEditProfile={() => setModal('editProfile')}
                  onChangeAvatar={handleChangeAvatar}
                  onNavigate={handleNavigate}
                  onOpenSection={(sectionId) => {
                    if (sectionId === 'addresses') {
                      handleNavigate('addresses');
                    } else if (sectionId === 'support') {
                      handleNavigate('support');
                    } else {
                      setModal(sectionId);
                    }
                  }}
                  onShowToast={showToast}
                />
              ) : (
                <LoginView onLogin={handleLogin} />
              )
            )}

            {activeTab === 'addresses' && (
              isLoggedIn ? (
                <AddressView
                  addresses={addresses}
                  defaultAddressId={defaultAddressId}
                  onSaveAddress={handleSaveAddress}
                  onDeleteAddress={handleDeleteAddress}
                  onSetDefault={(id) => {
                    setDefaultAddressId(id);
                    const found = addresses.find((a) => a.id === id);
                    if (found) setLocation(found.address);
                    showToast('Default delivery address updated');
                  }}
                  onBack={() => handleNavigate('home')}
                  onShowToast={showToast}
                />
              ) : (
                <LoginView onLogin={handleLogin} />
              )
            )}

            {activeTab === 'support' && (
              <SupportView
                tickets={tickets}
                onRaiseTicket={handleRaiseTicket}
                onBack={() => handleNavigate('home')}
                onOpenOrders={() => handleNavigate('orders')}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'checkout' && (
              <CheckoutView
                items={cart}
                addresses={addresses}
                selectedAddressId={defaultAddressId}
                onSelectAddress={(id) => {
                  setDefaultAddressId(id);
                  const found = addresses.find((a) => a.id === id);
                  if (found) setLocation(found.address);
                }}
                onUpdateQty={(id, delta) => {
                  setCart((prev) =>
                    prev.map((item) =>
                      item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
                    )
                  );
                }}
                onRemoveItem={(id) => {
                  setCart((prev) => prev.filter((item) => item.id !== id));
                }}
                onAddMoreItems={() => handleNavigate('shop')}
                onManageAddresses={() => handleNavigate('addresses')}
                onPlaceOrder={({ totalPayable, paymentMethod, paymentCode, onRazorpayComplete }) => {
                  if (!isLoggedIn) {
                    setReturnTabAfterLogin('checkout');
                    setShowAuthModal(true);
                    showToast('Please login to place your order');
                    return null;
                  }
                  if (paymentCode !== 'cod') {
                    openRazorpayPayment({
                      amount: totalPayable,
                      customerName: profile.name,
                      customerEmail: profile.email,
                      customerPhone: profile.phone,
                      description: `Nandas Mart Order (${cart.length} items)`,
                      onSuccess: (rzpRes) => {
                        const orderId = commitOrderAfterPayment(cart, totalPayable, {
                          ...rzpRes,
                          method: paymentMethod || rzpRes?.method || 'Razorpay Online',
                        });
                        setCart([]);
                        syncStoreNow();
                        showToast(`Payment successful! Order #${orderId} confirmed.`);
                        onRazorpayComplete?.(orderId);
                      },
                      onFailure: (msg) => showToast(msg || 'Payment cancelled'),
                    });
                    return 'PENDING_RAZORPAY';
                  }
                  const orderId = commitOrderAfterPayment(cart, totalPayable, {
                    payment_id: `NM-PAY-${Date.now().toString().slice(-6)}`,
                    method: paymentMethod || 'COD / UPI',
                  });
                  setCart([]);
                  syncStoreNow();
                  showToast(`Order #${orderId} placed successfully!`);
                  return orderId;
                }}
                onBack={() => handleNavigate('home')}
                onViewOrders={() => handleNavigate('home')}
                onShowToast={showToast}
              />
            )}
          </>
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={handleNavigate} />

      {/* Hanging Floating Cart Icon (only visible after login) */}
      {isLoggedIn && cartCount > 0 && activeTab !== 'checkout' && (
        <button
          type="button"
          className={`floating-cart-btn ${cartBump ? 'bump' : ''}`}
          onClick={() => setModal('cart')}
          aria-label={`Open cart with ${cartCount} items`}
        >
          <span className="fc-icon-wrap">
            <ShoppingCart size={20} color="#fffa9c" />
            <span className="fc-badge">{cartCount}</span>
          </span>
          <span className="fc-meta">
            <span className="fc-label">Cart</span>
            <span className="fc-total">₹{cart.reduce((s, i) => s + i.price * i.qty, 0)}</span>
          </span>
        </button>
      )}

      {/* Modals & Side Drawer */}
      {modal === 'menu' ? (
        <div className="nm-drawer-backdrop" onClick={() => setModal(null)}>
          <aside className="nm-drawer" onClick={(e) => e.stopPropagation()} aria-label="Nandas Mart Menu">
            <div className="nm-drawer-header" style={{ backgroundImage: "url('/images/login-header.png')" }}>
              <button
                type="button"
                className="nm-drawer-close"
                onClick={() => setModal(null)}
                aria-label="Close menu"
              >
                <X size={17} strokeWidth={2.6} />
              </button>
            </div>

            <nav className="nm-drawer-nav">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'categories', label: 'Categories', icon: LayoutGrid },
                { id: 'shop', label: 'Shop', icon: ShoppingBag },
                ...(isLoggedIn
                  ? [
                      { id: 'orders', label: 'My Orders', icon: ShoppingCart },
                      { id: 'addresses', label: 'My Address', icon: MapPinned },
                    ]
                  : [
                      { id: 'account', label: 'Login / Sign In', icon: LogOut },
                    ]),
                { id: 'about', label: 'About Us', icon: Info },
                { id: 'support', label: 'Support', icon: LifeBuoy },
              ].map((nav) => {
                const Icon = nav.icon;
                const isActive = activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    className={`nm-drawer-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      handleNavigate(nav.id);
                      setModal(null);
                    }}
                  >
                    <span className="nm-drawer-icon-box">
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <span className="nm-drawer-label">{nav.label}</span>
                    <ChevronRight size={17} color="#880E1F" />
                  </button>
                );
              })}
            </nav>

            <div className="nm-drawer-footer" aria-hidden="true">
              <img src="/images/login-header.png" alt="" className="nm-drawer-footer-img" />
            </div>
          </aside>
        </div>
      ) : modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {modal === 'location' && 'Select Delivery Location'}
                {modal === 'cart' && `Your Cart (${cartCount} Items)`}
                {modal === 'search' && 'Search Nandas Mart Products'}
                {modal === 'menu' && 'Nandas Mart Menu'}
                {modal === 'catering' && 'Organic Catering Enquiry'}
                {modal === 'editProfile' && 'Edit Profile'}
                {modal === 'notifications' && 'Notifications'}
                {modal === 'addresses' && 'Saved Addresses'}
                {modal === 'wishlist' && `My Wishlist (${wishlistedProducts.length})`}
                {modal === 'coupons' && 'My Coupons'}
                {modal === 'rewards' && 'Reward Points'}
                {modal === 'support' && 'Help & Support'}
                {modal === 'terms' && 'Terms & Conditions'}
                {modal === 'privacy' && 'Privacy Policy'}
                {modal === 'refund' && 'Refund & Return Policy'}
                {modal === 'logout' && 'Logout'}
                {modal === 'orderDetail' && `Order #${activeOrderModal?.id}`}
              </div>
              <button onClick={() => setModal(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {modal === 'notifications' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                    }
                    style={{ fontSize: 12, fontWeight: 600, color: '#3b7a1e' }}
                  >
                    Mark all as read
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item))
                      )
                    }
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: 10,
                      borderRadius: 12,
                      border: '1px solid #ece6d5',
                      background: n.unread ? '#fffbe6' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: '#ebf5e1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Bell size={16} color="#3b7a1e" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#231f20' }}>{n.title}</span>
                        <span style={{ fontSize: 10.5, color: '#66635c' }}>{n.time}</span>
                      </div>
                      <p style={{ fontSize: 11.5, color: '#5b564e', marginTop: 2 }}>{n.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {modal === 'location' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {DELIVERY_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setLocation(loc);
                      setModal(null);
                      showToast('Delivery location updated');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: location === loc ? '1.5px solid #3b7a1e' : '1px solid #e5e0d0',
                      background: location === loc ? '#f2f9eb' : '#ffffff',
                      fontSize: 13,
                      fontWeight: 600,
                      textAlign: 'left',
                    }}
                  >
                    <span>{loc}</span>
                    {location === loc && <Check size={16} color="#3b7a1e" />}
                  </button>
                ))}
              </div>
            )}

            {modal === 'cart' && (
              <div>
                {cart.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#66635c', padding: '16px 0' }}>
                    Your cart is empty. Add fresh organic items from Shop!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {cart.map((item) => {
                      const key = `${item.id}__${item.weight}`;
                      return (
                        <div
                          key={key}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: 8,
                            border: '1px solid #ece6d5',
                            borderRadius: 10,
                          }}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 8 }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                            <div style={{ fontSize: 11.5, color: '#5c6356' }}>
                              {item.weight} &bull; ₹{item.price} &times; {item.qty} = <strong>₹{item.price * item.qty}</strong>
                            </div>
                          </div>
                          <div className="co-qty-pill" style={{ padding: '2px 6px', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(key, -1)}
                              aria-label="Decrease"
                            >
                              -
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQty(key, 1)}
                              aria-label="Increase"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() =>
                              setCart((prev) =>
                                prev.filter((c) => `${c.id}__${c.weight}` !== key)
                              )
                            }
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} color="#d62d26" />
                          </button>
                        </div>
                      );
                    })}
                    <button
                      className="add-cart-btn"
                      style={{ marginTop: 6, padding: '10px 14px', fontSize: 13.5 }}
                      onClick={() => {
                        setModal(null);
                        handleNavigate('checkout');
                      }}
                    >
                      Proceed to Checkout &rarr; &bull; ₹{cart.reduce((s, i) => s + i.price * i.qty, 0)}
                    </button>
                  </div>
                )}
              </div>
            )}

            {modal === 'search' && (
              <div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fertilizers, pesticides, seeds, tools..."
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1.5px solid #3b7a1e',
                    fontSize: 13.5,
                    marginBottom: 12,
                    outline: 'none',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {searchResults.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setModal(null);
                        handleOpenProduct(p);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 8,
                        border: '1px solid #ece6d5',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <img src={p.image} alt={p.name} style={{ width: 46, height: 46, objectFit: 'contain' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: '#66635c' }}>
                          {p.weight} &bull; ₹{p.price}
                        </div>
                      </div>
                      <button
                        className="order-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p);
                        }}
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modal === 'menu' && (
              <div className="grand-menu-wrap">
                <div className="grand-menu-brand">
                  <img
                    src="/images/logo.png"
                    alt="Nandas Mart"
                    className="grand-menu-logo"
                  />
                  <div>
                    <div className="grand-menu-title">Nandas Mart</div>
                    <div className="grand-menu-sub">Agri Products • Soil &amp; Plant Health</div>
                  </div>
                </div>

                <div className="grand-menu-list">
                  {[
                    { id: 'home', label: 'Home', desc: 'Explore agri inputs & farm solutions', icon: Home },
                    { id: 'categories', label: 'Categories', desc: 'Shop by agri categories', icon: LayoutGrid },
                    { id: 'shop', label: 'Shop', desc: 'Browse all fertilizers, seeds & tools', icon: ShoppingBag },
                    ...(isLoggedIn
                      ? [
                          { id: 'orders', label: 'My Orders', desc: 'Track & manage your orders', icon: ShoppingCart },
                          { id: 'addresses', label: 'My Address', desc: 'Manage farm & godown addresses', icon: MapPinned },
                        ]
                      : [
                          { id: 'account', label: 'Login / Sign In', desc: 'Sign in to view Orders & Addresses', icon: LogOut },
                        ]),
                    { id: 'about', label: 'About Us', desc: 'About Nandas Mart — Agri Mall', icon: Info },
                    { id: 'support', label: 'Support', desc: 'Expert farm support & ticket status', icon: LifeBuoy },
                  ].map((nav) => {
                    const Icon = nav.icon;
                    const targetTab = nav.target || nav.id;
                    const isActive = activeTab === targetTab;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        className={`grand-menu-item ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          handleNavigate(targetTab);
                          setModal(null);
                        }}
                      >
                        <div className="grand-menu-icon">
                          <Icon size={18} />
                        </div>
                        <div className="grand-menu-text">
                          <div className="grand-menu-item-title">{nav.label}</div>
                          <div className="grand-menu-item-desc">{nav.desc}</div>
                        </div>
                        <ChevronRight size={17} color="#5c6356" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {modal === 'addresses' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      border: '1px solid #e5e0d0',
                      background: '#fcfaf2',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#880E1F' }}>{addr.label}</div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{addr.name} &bull; {addr.phone}</div>
                      <div style={{ fontSize: 12, color: '#66635c' }}>{addr.address}</div>
                    </div>
                    <button
                      className="order-action-btn"
                      onClick={() => {
                        setLocation(addr.address);
                        setModal(null);
                        showToast(`Switched to ${addr.label} address`);
                      }}
                    >
                      Use
                    </button>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const newAddr = {
                      id: `addr-${Date.now()}`,
                      label: fd.get('label') || 'Other',
                      name: profile.name,
                      address: fd.get('address'),
                      phone: profile.phone,
                    };
                    setAddresses((prev) => [...prev, newAddr]);
                    showToast('Address added');
                    e.currentTarget.reset();
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}
                >
                  <input name="label" required placeholder="Label (e.g. Parents Home)" style={{ padding: 9, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 12.5 }} />
                  <input name="address" required placeholder="Full Address & Pincode" style={{ padding: 9, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 12.5 }} />
                  <button type="submit" className="add-cart-btn">Add New Address</button>
                </form>
              </div>
            )}

            {modal === 'wishlist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {wishlistedProducts.length === 0 ? (
                  <p style={{ fontSize: 13, color: '#66635c' }}>No favourite items saved yet.</p>
                ) : (
                  wishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setModal(null);
                        handleOpenProduct(p);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 8,
                        border: '1px solid #ece6d5',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <img src={p.image} alt={p.name} style={{ width: 48, height: 48, objectFit: 'contain' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: '#66635c' }}>₹{p.price} &bull; {p.weight}</div>
                      </div>
                      <button
                        className="order-action-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(p);
                        }}
                      >
                        <ShoppingCart size={12} /> Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {modal === 'coupons' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {AVAILABLE_COUPONS.map((c) => (
                  <div
                    key={c.code}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 12,
                      borderRadius: 12,
                      border: '1.5px dashed #3b7a1e',
                      background: '#f5faef',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#2a5c14' }}>{c.code}</div>
                      <div style={{ fontSize: 11.5, color: '#4f4a42' }}>{c.desc}</div>
                    </div>
                    <button
                      className="order-action-btn"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code);
                        showToast(`Coupon ${c.code} copied!`);
                      }}
                    >
                      <Tag size={12} /> Copy
                    </button>
                  </div>
                ))}
              </div>
            )}

            {modal === 'rewards' && (
              <div style={{ textAlign: 'center', padding: '10px 4px' }}>
                <Coins size={38} color="#d98218" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: 26, fontWeight: 800, color: '#880E1F' }}>250 Points</div>
                <p style={{ fontSize: 12.5, color: '#66635c', margin: '6px 0 14px' }}>
                  Worth ₹125 in Organic Nandas Mart credits. Earn 10 points on every ₹100 spent!
                </p>
                <button
                  className="add-cart-btn"
                  onClick={() => {
                    setModal(null);
                    handleNavigate('shop');
                  }}
                >
                  Redeem on Next Order
                </button>
              </div>
            )}

            {modal === 'support' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, background: '#f5faef', borderRadius: 12 }}>
                  <Headphones size={22} color="#3b7a1e" />
                  <div>
                    <div style={{ fontWeight: 700 }}>Customer Care (8 AM – 9 PM)</div>
                    <div style={{ color: '#66635c', fontSize: 12 }}>+91 81799 93229 &bull; support@organicbandi.in</div>
                  </div>
                </div>
                <button className="add-cart-btn" onClick={() => { setModal(null); showToast('Support ticket created! Callback in 15 mins.'); }}>
                  Request Instant Callback
                </button>
              </div>
            )}

            {modal === 'terms' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <FileText size={16} color="#3b7a1e" /> Organic Nandas Mart Terms of Service
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.termsConditions}</p>
              </div>
            )}

            {modal === 'privacy' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <ShieldCheck size={16} color="#3b7a1e" /> Your Privacy Matters
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.privacyPolicy}</p>
              </div>
            )}

            {modal === 'refund' && (
              <div style={{ fontSize: 12.5, color: '#4f4a42', lineHeight: 1.55, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#231f20' }}>
                  <ShieldCheck size={16} color="#3b7a1e" /> Refund &amp; Return Policy
                </div>
                <p style={{ whiteSpace: 'pre-line' }}>{siteSettings.refundPolicy}</p>
              </div>
            )}

            {modal === 'logout' && (
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <LogOut size={32} color="#d62d26" style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 14 }}>
                  Are you sure you want to logout from {profile.name}&apos;s account?
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    onClick={() => setModal(null)}
                    style={{ padding: 10, borderRadius: 999, border: '1px solid #dfd9c8', fontWeight: 700, fontSize: 13 }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsLoggedIn(false);
                      try {
                        localStorage.removeItem('nandas_mart_logged_in');
                      } catch { /* ignore */ }
                      setModal(null);
                      handleNavigate('account');
                      showToast('Logged out successfully');
                    }}
                    style={{ padding: 10, borderRadius: 999, background: '#d62d26', color: '#fff', fontWeight: 700, fontSize: 13 }}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}

            {modal === 'orderDetail' && activeOrderModal && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>Status: {activeOrderModal.status}</span>
                  <span>{activeOrderModal.total}</span>
                </div>
                <div style={{ fontSize: 12, color: '#66635c' }}>Placed on {activeOrderModal.date}</div>
                <div style={{ padding: 10, borderRadius: 10, background: '#f5faef', fontSize: 12 }}>
                  Delivery Address: {location}
                </div>
                <button
                  className="add-cart-btn"
                  onClick={() => {
                    setModal(null);
                    handleAddToCart(PRODUCTS[0], 1);
                  }}
                >
                  Reorder Items
                </button>
              </div>
            )}

            {modal === 'catering' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setModal(null);
                  showToast('Catering enquiry submitted! We will call you soon.');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <input required placeholder="Event Type (Wedding, Birthday, Corporate)" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input required type="number" placeholder="Approx. Guest Count" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input required type="tel" placeholder="Contact Phone Number" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <button type="submit" className="add-cart-btn" style={{ padding: 10, fontSize: 13.5 }}>
                  Submit Catering Enquiry
                </button>
              </form>
            )}

            {modal === 'editProfile' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  setProfile((prev) => ({
                    ...prev,
                    name: form.get('name') || prev.name,
                    email: form.get('email') || prev.email,
                    phone: form.get('phone') || prev.phone,
                  }));
                  setModal(null);
                  showToast('Profile updated');
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <input name="name" defaultValue={profile.name} placeholder="Full Name" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input name="email" defaultValue={profile.email} placeholder="Email" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <input name="phone" defaultValue={profile.phone} placeholder="Phone" style={{ padding: 10, borderRadius: 10, border: '1px solid #dfd9c8', fontSize: 13 }} />
                <button type="submit" className="add-cart-btn" style={{ padding: 10, fontSize: 13.5 }}>
                  Save Changes
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}
