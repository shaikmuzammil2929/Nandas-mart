import { useState } from 'react';
import {
  LayoutDashboard,
  LayoutGrid,
  ShoppingBag,
  ShoppingCart,
  Users,
  CreditCard,
  BadgePercent,
  UtensilsCrossed,
  Headphones,
  Star,
  BarChart3,
  UserCog,
  Settings,
  Menu,
  X,
  Calendar,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  ChevronRight,
  Trophy,
  AlertTriangle,
  Hourglass,
  IndianRupee,
  ArrowLeft,
  Send,
  Trash2,
  Pencil,
  Upload,
  ShieldCheck,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Tag,
  Truck,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  AVAILABLE_COUPONS,
  PRODUCTS,
} from '../data/mockData';
import {
  CategoriesAdmin,
  ProductsAdmin,
  CustomersAdmin,
  PaymentsAdmin,
  SupportAdmin,
  ReviewsAdmin,
  StaffAdmin,
  WebsiteSettingsAdmin,
  OrdersAdmin,
} from './AdminSections';
import { uploadImageToS3, createShiprocketShipment } from '../utils/integrations';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, dynamicBadge: true },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments & Transactions', icon: CreditCard },
  { id: 'offers', label: 'Offers & Coupons', icon: BadgePercent },
  { id: 'support', label: 'Customer Support', icon: Headphones },
  { id: 'reviews', label: 'Ratings & Reviews', icon: Star },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'delivery', label: 'Delivery Partners', icon: Truck },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

const INITIAL_SECTION_DATA = {
  orders: [],
  customers: [],
  payments: [],
  offers: AVAILABLE_COUPONS.map((c) => ({
    id: c.code,
    title: `${c.code} (₹${c.discount} OFF)`,
    subtitle: c.desc,
    image: '/images/cat-fertilizers.png',
  })),
};

const STAFF_PERMISSIONS = [
  'Manage Products',
  'Manage Orders',
  'View Analytics',
  'Customer Support',
  'Website Settings',
];

const INITIAL_STAFF = [
  {
    id: 'stf-1',
    name: 'Suresh Kumar',
    contact: '+91 98480 11223',
    role: 'Store Manager',
    permissions: ['Manage Products', 'Manage Orders', 'View Analytics'],
  },
  {
    id: 'stf-2',
    name: 'Kavya Reddy',
    contact: 'support@nandasmart.in',
    role: 'Support Executive',
    permissions: ['Customer Support', 'Manage Orders'],
  },
];

const SALES_POINTS = {
  Week: [14, 19, 15.5, 22, 30, 27.5, 22],
  Month: [18, 21, 24, 20, 28, 31, 29],
  Year: [12, 17, 23, 25, 32, 30, 33],
};

export default function AdminPanel({
  initialSection = 'dashboard',
  products = PRODUCTS,
  onUpdateProducts,
  categories = ALL_CATEGORIES,
  onUpdateCategories,
  orders = [],
  onUpdateOrders,
  customers = [],
  onUpdateCustomers,
  payments = [],
  reviews,
  tickets,
  onResolveTicket,
  cateringMenu,
  onUpdateCateringMenu,
  cateringBookings,
  deliveryUsers = [],
  onUpdateDeliveryUsers,
  siteSettings,
  onUpdateSettings,
  onExitAdmin,
  onShowToast,
}) {
  const [section, setSection] = useState(initialSection);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeframe, setTimeframe] = useState('Week');
  const [selectedDate, setSelectedDate] = useState('2026-12-26');

  const [sectionItems, setSectionItems] = useState(() => ({
    ...INITIAL_SECTION_DATA,
    reviews: reviews.map((r) => ({
      id: r.id,
      title: `${r.name} (${r.rating}★)`,
      subtitle: r.comment,
      image: '/images/logo.png',
    })),
  }));

  // Generic Upload New / Edit Modal state
  const [crudModalOpen, setCrudModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0]?.id || 'fertilizers');
  const [formImage, setFormImage] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formMrp, setFormMrp] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formActive, setFormActive] = useState(true);

  const [delivName, setDelivName] = useState('');
  const [delivUserId, setDelivUserId] = useState('');
  const [delivPhone, setDelivPhone] = useState('');
  const [delivPass, setDelivPass] = useState('');
  const [delivZone, setDelivZone] = useState('Hyderabad West');

  // Catering Menu form state
  const [editingCatId, setEditingCatId] = useState(null);
  const [catName, setCatName] = useState('');
  const [catPrice, setCatPrice] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImg, setCatImg] = useState('/images/catering-bg.png');

  // Staff Management state
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [staffName, setStaffName] = useState('');
  const [staffContact, setStaffContact] = useState('');
  const [staffRole, setStaffRole] = useState('Store Manager');
  const [staffPerms, setStaffPerms] = useState(['Manage Products', 'Manage Orders']);

  // Support Chat & Ticket Resolve state
  const [chatReply, setChatReply] = useState('');
  const [ticketAnswers, setTicketAnswers] = useState({});
  const [supportMessages, setSupportMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('nandas_mart_support_chat');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'm1',
              sender: 'admin',
              text: 'Namaste! Welcome to Nandas Mart Support. How can we help you today?',
              time: '02:15 PM',
            },
          ];
    } catch {
      return [];
    }
  });

  // Offers & Coupons dedicated state
  const [coupons, setCoupons] = useState(() =>
    AVAILABLE_COUPONS.map((c, idx) => ({
      id: `cpn-${idx}`,
      code: c.code,
      discountType: 'Flat ₹',
      discountValue: c.discount,
      minOrder: idx === 1 ? 499 : 199,
      expiry: '2026-12-31',
      desc: c.desc,
      active: true,
    }))
  );
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState('Flat ₹');
  const [cpnValue, setCpnValue] = useState('');
  const [cpnMinOrder, setCpnMinOrder] = useState('199');
  const [cpnExpiry, setCpnExpiry] = useState('2026-12-31');
  const [cpnDesc, setCpnDesc] = useState('');

  // Reports Calendar state
  const [repFrom, setRepFrom] = useState('2026-12-01');
  const [repTo, setRepTo] = useState('2026-12-26');

  // Website Settings local draft
  const [draftSettings, setDraftSettings] = useState(siteSettings);

  const handleNavClick = (id) => {
    setSection(id);
    setSidebarOpen(false);
    setCrudModalOpen(false);
    setEditingId(null);
  };

  const openUploadModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormSubtitle('');
    setFormCategory(categories[0]?.id || 'fertilizers');
    setFormImage('/images/prod-urea.png');
    setFormPrice('');
    setFormMrp('');
    setFormWeight('');
    setFormStock('');
    setFormActive(true);
    setCrudModalOpen(true);
  };

  const handleImageFile = async (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const uploadedUrl = await uploadImageToS3(reader.result, file.name, section);
        setter(uploadedUrl);
        if (uploadedUrl.startsWith('http')) {
          onShowToast('Image uploaded to AWS S3!');
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (section === 'products' && onUpdateProducts) {
      const numPrice = Number(formPrice);
      const numMrp = Number(formMrp) || numPrice;
      const numStock = formStock === '' ? 0 : Number(formStock);
      if (!numPrice || numPrice <= 0) {
        onShowToast('Please enter a valid Price');
        return;
      }
      const discPct = numMrp > numPrice ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;
      if (editingId) {
        onUpdateProducts(
          products.map((p) =>
            p.id === editingId
              ? {
                  ...p,
                  name: formTitle.trim(),
                  price: numPrice,
                  mrp: numMrp,
                  discount: discPct > 0 ? `${discPct}% OFF` : '',
                  weight: formWeight.trim() || p.weight,
                  stock: numStock,
                  active: formActive,
                  category: formCategory,
                  image: formImage || p.image,
                }
              : p
          )
        );
        onShowToast('Product updated & synced to storefront!');
      } else {
        const newProd = {
          id: `prod-${Date.now()}`,
          name: formTitle.trim(),
          weight: formWeight.trim() || '1 Unit',
          price: numPrice,
          mrp: numMrp,
          discount: discPct > 0 ? `${discPct}% OFF` : '',
          stock: numStock,
          category: formCategory,
          featured: true,
          addedByAdmin: true,
          active: formActive,
          image: formImage || '/images/prod-urea.png',
        };
        onUpdateProducts([newProd, ...products]);
        onShowToast('New product uploaded & live on website!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

    if (section === 'categories' && onUpdateCategories) {
      if (editingId) {
        onUpdateCategories(
          categories.map((c) =>
            c.id === editingId
              ? {
                  ...c,
                  title: formTitle.trim(),
                  subtitle: formSubtitle.trim() || c.subtitle,
                  image: formImage || c.image,
                }
              : c
          )
        );
        onShowToast('Category updated & synced to storefront!');
      } else {
        const newCat = {
          id: formTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: formTitle.trim(),
          subtitle: formSubtitle.trim() || '0 Active Products',
          image: formImage || '/images/cat-fertilizers.png',
          active: true,
        };
        onUpdateCategories([newCat, ...categories]);
        onShowToast('New category added & live on website!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

    if (section === 'customers' && onUpdateCustomers) {
      if (editingId) {
        onUpdateCustomers(
          customers.map((c) =>
            c.id === editingId ? { ...c, title: formTitle.trim(), phone: formSubtitle.trim() || c.phone } : c
          )
        );
        onShowToast('Customer updated!');
      } else {
        onUpdateCustomers([
          {
            id: `cust-${Date.now()}`,
            title: formTitle.trim(),
            phone: formSubtitle.trim() || '+91 98765 43210',
            email: 'customer@nandasmart.in',
            orders: 0,
            spent: '₹0',
            type: 'New',
            active: true,
            image: formImage || '/images/logo.png',
          },
          ...customers,
        ]);
        onShowToast('Customer added!');
      }
      setCrudModalOpen(false);
      setEditingId(null);
      return;
    }

    const currentList = sectionItems[section] || [];

    if (editingId) {
      const updated = currentList.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: formTitle.trim(),
              subtitle: formSubtitle.trim() || item.subtitle,
              category: formCategory,
              image: formImage || item.image,
            }
          : item
      );
      setSectionItems((prev) => ({ ...prev, [section]: updated }));
      onShowToast('Changes saved!');
    } else {
      const newItem = {
        id: `${section}-${Date.now()}`,
        title: formTitle.trim(),
        subtitle: formSubtitle.trim() || `${formCategory} • Added by Admin`,
        category: formCategory,
        image: formImage || '/images/prod-urea.png',
      };
      setSectionItems((prev) => ({ ...prev, [section]: [newItem, ...currentList] }));
      onShowToast('New item uploaded!');
    }

    setCrudModalOpen(false);
    setEditingId(null);
  };

  const handleEditItem = (item) => {
    setEditingId(item.id);
    setFormTitle(item.name || item.title || '');
    setFormSubtitle(item.subtitle || '');
    setFormCategory(item.category || categories[0]?.id || 'fertilizers');
    setFormImage(item.image || '/images/prod-urea.png');
    setFormPrice(item.price != null ? String(item.price) : '');
    setFormMrp(item.mrp != null ? String(item.mrp) : '');
    setFormWeight(item.weight || '');
    setFormStock(item.stock != null ? String(item.stock) : '20');
    setFormActive(item.active !== false);
    setCrudModalOpen(true);
  };

  const handleDeleteItem = (id) => {
    if (section === 'products' && onUpdateProducts) {
      onUpdateProducts(products.filter((p) => p.id !== id));
      onShowToast('Product deleted from website!');
      return;
    }
    if (section === 'categories' && onUpdateCategories) {
      onUpdateCategories(categories.filter((c) => c.id !== id));
      onShowToast('Category deleted from website!');
      return;
    }
    if (section === 'customers' && onUpdateCustomers) {
      onUpdateCustomers(customers.filter((c) => c.id !== id));
      onShowToast('Customer removed');
      return;
    }
    setSectionItems((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((item) => item.id !== id),
    }));
    onShowToast('Item deleted');
  };

  const handleAddCateringItem = (e) => {
    e.preventDefault();
    if (!catName.trim() || !catPrice) return;
    if (editingCatId) {
      const updated = cateringMenu.map((item) =>
        item.id === editingCatId
          ? {
              ...item,
              name: catName.trim(),
              desc: catDesc.trim() || item.desc,
              pricePerPlate: Number(catPrice),
              image: catImg || item.image,
            }
          : item
      );
      onUpdateCateringMenu(updated);
      setEditingCatId(null);
      onShowToast('Catering menu item updated!');
    } else {
      const nextItem = {
        id: `cm-${Date.now()}`,
        name: catName.trim(),
        desc: catDesc.trim() || '100% Organic freshly prepared catering menu',
        pricePerPlate: Number(catPrice),
        image: catImg || '/images/catering-bg.png',
      };
      onUpdateCateringMenu([nextItem, ...cateringMenu]);
      onShowToast('Catering menu item added!');
    }
    setCatName('');
    setCatPrice('');
    setCatDesc('');
    setCatImg('/images/catering-bg.png');
  };

  const handleEditCateringItem = (item) => {
    setEditingCatId(item.id);
    setCatName(item.name);
    setCatPrice(String(item.pricePerPlate));
    setCatDesc(item.desc || '');
    setCatImg(item.image || '/images/catering-bg.png');
  };

  const toggleStaffPerm = (perm) => {
    setStaffPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreateStaff = (e) => {
    e.preventDefault();
    if (!staffName.trim()) return;
    setStaffList((prev) => [
      {
        id: `stf-${Date.now()}`,
        name: staffName.trim(),
        contact: staffContact.trim() || 'staff@nandasmart.in',
        role: staffRole,
        permissions: staffPerms,
      },
      ...prev,
    ]);
    setStaffName('');
    setStaffContact('');
    onShowToast('Staff member created with role-based access!');
  };

  const handleSendAdminChat = (e) => {
    e.preventDefault();
    if (!chatReply.trim()) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const next = [
      ...supportMessages,
      { id: `adm-${Date.now()}`, sender: 'admin', text: chatReply.trim(), time: nowTime },
    ];
    setSupportMessages(next);
    try {
      localStorage.setItem('nandas_mart_support_chat', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setChatReply('');
    onShowToast('Reply sent to customer!');
  };

  const handleSaveCoupon = (e) => {
    e.preventDefault();
    if (!cpnCode.trim() || !cpnValue) return;
    if (editingCouponId) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === editingCouponId
            ? {
                ...c,
                code: cpnCode.trim().toUpperCase(),
                discountType: cpnType,
                discountValue: Number(cpnValue),
                minOrder: Number(cpnMinOrder) || 0,
                expiry: cpnExpiry,
                desc: cpnDesc.trim() || c.desc,
              }
            : c
        )
      );
      setEditingCouponId(null);
      onShowToast('Coupon updated!');
    } else {
      setCoupons((prev) => [
        {
          id: `cpn-${Date.now()}`,
          code: cpnCode.trim().toUpperCase(),
          discountType: cpnType,
          discountValue: Number(cpnValue),
          minOrder: Number(cpnMinOrder) || 0,
          expiry: cpnExpiry,
          desc: cpnDesc.trim() || 'Special Nandas Mart discount',
          active: true,
        },
        ...prev,
      ]);
      onShowToast('New coupon created!');
    }
    setCpnCode('');
    setCpnValue('');
    setCpnDesc('');
  };

  const handleDownloadExcel = () => {
    const csvRows = [
      ['Nandas Mart Sales Report', `${repFrom} to ${repTo}`],
      [],
      ['Metric', 'Value'],
      ['Gross Revenue', 'Rs. 3,80,250'],
      ['Net Profit', 'Rs. 3,29,950'],
      ['Avg. Order Value', 'Rs. 450'],
      ['Customer Satisfaction', '4.8 / 5'],
      [],
      ['Category', 'Revenue', 'Share'],
      ['Organic Groceries', 'Rs. 1,59,705', '42%'],
      ['Oils, Ghee & Bottles', 'Rs. 98,865', '26%'],
      ['Organic Snacks', 'Rs. 60,840', '16%'],
      ['Organic Catering', 'Rs. 60,840', '16%'],
    ];
    const csvContent = csvRows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nandas-mart-report-${repFrom}-to-${repTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Excel (CSV) report downloaded!');
  };

  const handleDownloadPdf = () => {
    window.print();
    onShowToast('Opening PDF print dialog...');
  };

  const liveRevenueNum = orders.reduce(
    (s, o) => s + (typeof o.amount === 'number' ? o.amount : Number(String(o.total || '0').replace(/[^0-9.]/g, '')) || 0),
    0
  );
  const dynRevenue = liveRevenueNum.toLocaleString('en-IN');
  const dynOrders = orders.length.toLocaleString('en-IN');
  const dynCustomers = customers.length.toLocaleString('en-IN');
  const dynPending = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
  const dynSales = liveRevenueNum.toLocaleString('en-IN');
  const dynProfit = Math.round(liveRevenueNum * 0.85).toLocaleString('en-IN');
  const dynPeak = liveRevenueNum.toLocaleString('en-IN');

  const liveCatItems = categories.map((c) => ({
    id: c.id,
    title: String(c.title || '').replace(/\n/g, ' '),
    subtitle: `${products.filter((p) => (p.category || '').toLowerCase() === c.id.toLowerCase()).length} Products`,
    image: c.image,
    active: c.active !== false,
  }));

  const liveProdItems = products.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.weight || '500 g'} • ₹${p.price}`,
    category: p.category || 'Groceries',
    image: p.image,
    active: p.active !== false,
  }));

  const pts = orders.length > 0 ? SALES_POINTS[timeframe] || SALES_POINTS.Week : [0, 0, 0, 0, 0, 0, 0];
  const chartCoords = pts.map((v, i) => [40 + i * 70, 145 - (v / 35) * 125]);
  const linePath = chartCoords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaPath = `${linePath} L${chartCoords[chartCoords.length - 1][0]},150 L${chartCoords[0][0]},150 Z`;

  const activeNavMeta = ADMIN_NAV.find((n) => n.id === section);
  const currentItems = sectionItems[section] || [];

  return (
    <div className="adm-shell">
      {sidebarOpen && (
        <div className="adm-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-sb-logo-box">
          <img
            src={siteSettings.logo || '/images/logo.png'}
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Nandas Mart"
            className="adm-sb-logo"
          />
          <button
            type="button"
            className="adm-sb-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="adm-nav" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`adm-nav-item ${active ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={17} />
                <span className="adm-nav-lbl">{item.label}</span>
                {item.dynamicBadge && <span className="adm-nav-badge">{orders.length}</span>}
              </button>
            );
          })}
        </nav>

        <div className="adm-sb-footer-card">
          <img
            src={siteSettings.logo || '/images/logo.png'}
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Nandas Mart"
            style={{ height: 40, margin: '0 auto 6px' }}
          />
          <img src="/images/hero-bg.png" alt="Organic Produce" className="adm-sb-basket" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-tb-left">
            <button
              type="button"
              className="adm-tb-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={22} color="#880E1F" />
            </button>
            <button type="button" className="adm-store-btn" onClick={onExitAdmin}>
              <ArrowLeft size={14} /> Storefront
            </button>
          </div>

          <div className="adm-tb-right">
            <button
              type="button"
              className="adm-profile-pill"
              onClick={() => handleNavClick('staff')}
            >
              <img src="/images/logo.png" alt="Admin" className="adm-avatar" />
              <span>Admin</span>
            </button>
          </div>
        </header>

        <main className="adm-content">
          {section === 'dashboard' && (
            <>
              <div className="adm-page-head">
                <div>
                  <h1 className="adm-h1">Dashboard</h1>
                  <p className="adm-sub">
                    Welcome back! Here&apos;s what&apos;s happening with your store today.
                  </p>
                </div>
                <label className="adm-date-pill" style={{ cursor: 'pointer' }}>
                  <Calendar size={14} color="#880E1F" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setSelectedDate(e.target.value);
                      onShowToast(`Dashboard updated for ${e.target.value}`);
                    }}
                    className="adm-date-input"
                    aria-label="Select dashboard calendar date"
                  />
                </label>
              </div>

              <div className="adm-kpi-grid">
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><IndianRupee size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Revenue</div>
                  <div className="adm-kpi-val">₹{dynRevenue}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 12%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><ShoppingCart size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Orders</div>
                  <div className="adm-kpi-val">{dynOrders}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 8%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><Users size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Customers</div>
                  <div className="adm-kpi-val">{dynCustomers}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 14%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><Hourglass size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Pending Orders</div>
                  <div className="adm-kpi-val">{dynPending}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> 2%</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon green"><ShoppingBag size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Total Products</div>
                  <div className="adm-kpi-val">{products.length}</div>
                  <div className="adm-kpi-trend up"><TrendingUp size={12} /> Live</div>
                </div>

                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon brown"><AlertTriangle size={18} color="#fff" /></div>
                  <div className="adm-kpi-lbl">Low Stock</div>
                  <div className="adm-kpi-val">0</div>
                  <div className="adm-kpi-trend up">All Stocked</div>
                </div>
              </div>

              <div className="adm-mid-grid">
                <div className="adm-sales-card">
                  <div className="adm-sales-head">
                    <div className="adm-sales-title-pill">
                      <BarChart3 size={16} /> Sales Overview
                    </div>
                    <div className="adm-tf-tabs">
                      {['Week', 'Month', 'Year'].map((tf) => (
                        <button
                          key={tf}
                          type="button"
                          className={`adm-tf-btn ${timeframe === tf ? 'active' : ''}`}
                          onClick={() => setTimeframe(tf)}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="adm-sales-body">
                    <div className="adm-sales-left">
                      <div className="adm-total-sales-box">
                        <div className="adm-ts-lbl">Total Sales</div>
                        <div className="adm-ts-val">₹{dynSales}</div>
                        <div className="adm-ts-sub">&uarr; 16% vs last week</div>
                      </div>
                      <div className="adm-mini-metrics">
                        <div><span>Total Orders</span><strong>{dynOrders}</strong></div>
                        <div><span>New Customers</span><strong>124</strong></div>
                        <div><span>Avg. Order Value</span><strong>₹450</strong></div>
                      </div>
                    </div>

                    <div className="adm-chart-wrap">
                      <svg viewBox="0 0 500 175" className="adm-chart-svg" aria-label="Sales trend chart">
                        <defs>
                          <linearGradient id="admArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6ab434" stopOpacity="0.38" />
                            <stop offset="100%" stopColor="#6ab434" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {[30, 65, 100, 135].map((y) => (
                          <line key={y} x1="30" y1={y} x2="480" y2={y} stroke="#ebe6d8" strokeWidth="1" />
                        ))}
                        <path d={areaPath} fill="url(#admArea)" />
                        <path d={linePath} fill="none" stroke="#1B8A2F" strokeWidth="3" />
                        {chartCoords.map(([x, y], i) => (
                          <g key={i}>
                            <circle cx={x} cy={y} r="5" fill="#1B8A2F" stroke="#fff" strokeWidth="2" />
                            <text x={x} y="168" textAnchor="middle" fontSize="11" fill="#880E1F" fontWeight="600">
                              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                            </text>
                          </g>
                        ))}
                        <rect x="285" y="4" width="76" height="26" rx="10" fill="#255810" />
                        <text x="323" y="21" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
                          ₹{dynPeak}
                        </text>
                      </svg>
                    </div>

                    <div className="adm-growth-box">
                      <div className="adm-growth-lbl">Growth Trend</div>
                      <div className="adm-growth-val">+16%</div>
                      <div className="adm-growth-sub">Compared to last month</div>
                      <img src="/images/hero-bg.png" alt="Growth" className="adm-growth-img" />
                    </div>
                  </div>
                </div>

                <div className="adm-qa-card">
                  <div className="adm-qa-head">Quick Actions &#9889;</div>
                  <div className="adm-qa-list">
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('products')}>
                      <PlusCircle size={17} color="#1B8A2F" />
                      <span>Add Product</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('categories')}>
                      <LayoutGrid size={17} color="#880E1F" />
                      <span>Add Category</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('orders')}>
                      <ShoppingCart size={17} color="#880E1F" />
                      <span>Manage Orders</span>
                      <ChevronRight size={16} />
                    </button>
                    <button type="button" className="adm-qa-btn" onClick={() => handleNavClick('settings')}>
                      <Settings size={17} color="#1B8A2F" />
                      <span>Website Settings</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="adm-bot-grid">
                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><Trophy size={15} color="#c98a2c" /> Best Selling Products</span>
                    <button type="button" onClick={() => handleNavClick('products')}>View All &rarr;</button>
                  </div>
                  <div className="adm-best-grid">
                    {PRODUCTS.slice(0, 3).map((p) => (
                      <div key={p.id} className="adm-best-item">
                        <img src={p.image} alt={p.name} />
                        <div className="adm-best-name">{p.name}</div>
                        <div className="adm-best-price">₹{p.price}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><ShoppingCart size={15} color="#880E1F" /> Recent Orders</span>
                    <button type="button" onClick={() => handleNavClick('orders')}>View All &rarr;</button>
                  </div>
                  <div className="adm-rec-list">
                    {orders.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#6b7265', padding: '12px 0' }}>
                        No orders placed yet (0).
                      </div>
                    ) : (
                      orders.slice(0, 5).map((o) => (
                        <div key={o.id} className="adm-rec-row">
                          <strong>#{o.id}</strong>
                          <span className="adm-st-pill adm-st-delivered">{o.status}</span>
                          <strong>{o.total || `₹${o.amount || 0}`}</strong>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="adm-panel-card">
                  <div className="adm-panel-head">
                    <span><BarChart3 size={15} color="#880E1F" /> Business Analytics</span>
                    <span className="adm-month-tag">This Month</span>
                  </div>
                  <div className="adm-ba-grid">
                    <div className="adm-ba-box green">
                      <div className="adm-ba-val">₹{dynSales}</div>
                      <div className="adm-ba-lbl">Total Sales</div>
                      <div className="adm-kpi-trend up">&uarr; 16%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹{dynPeak}</div>
                      <div className="adm-ba-lbl">Discounts</div>
                      <div className="adm-kpi-trend up">&uarr; 10%</div>
                    </div>
                    <div className="adm-ba-box green">
                      <div className="adm-ba-val">₹0</div>
                      <div className="adm-ba-lbl">Refunds</div>
                      <div className="adm-kpi-trend down">&darr; 4%</div>
                    </div>
                    <div className="adm-ba-box cream">
                      <div className="adm-ba-val">₹{dynProfit}</div>
                      <div className="adm-ba-lbl">Profit</div>
                      <div className="adm-kpi-trend up">&uarr; 18%</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="adm-bottom-strip">
                <div>
                  <strong className="adm-bs-brand">Nandas Mart</strong>
                  <div className="adm-bs-sub">Your Health is our Wealth</div>
                </div>
                <div className="adm-bs-mid">Fresh &bull; Healthy &bull; Pure</div>
                <button
                  type="button"
                  className="adm-grow-btn"
                  onClick={() => handleNavClick('orders')}
                >
                  Grow Together &rarr;
                </button>
              </div>
            </>
          )}

          {/* Categories (image 34 & 35) */}
          {section === 'categories' && (
            <CategoriesAdmin
              items={liveCatItems}
              onOpenModal={openUploadModal}
              onToggleActive={(id) => {
                onUpdateCategories?.(
                  categories.map((c) => (c.id === id ? { ...c, active: c.active === false ? true : false } : c))
                );
              }}
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Products (image 36 & 37) */}
          {section === 'products' && (
            <ProductsAdmin
              items={liveProdItems}
              onOpenModal={openUploadModal}
              onToggleActive={(id) => {
                onUpdateProducts?.(
                  products.map((x) => (x.id === id ? { ...x, active: x.active === false ? true : false } : x))
                );
              }}
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
              onDuplicate={(item) => {
                const orig = products.find((p) => p.id === item.id);
                if (orig && onUpdateProducts) {
                  onUpdateProducts([{ ...orig, id: `dup-${Date.now()}`, name: `${orig.name} (Copy)` }, ...products]);
                  onShowToast('Product duplicated & live on website!');
                }
              }}
            />
          )}

          {/* Orders Management */}
          {section === 'orders' && (
            <OrdersAdmin
              orders={orders}
              onCycleOrderStatus={(id) => {
                const seq = ['Pending', 'Processing', 'Packed', 'Out for Delivery', 'Delivered', 'Cancelled'];
                onUpdateOrders?.(
                  orders.map((o) =>
                    o.id === id ? { ...o, status: seq[(seq.indexOf(o.status) + 1) % seq.length] } : o
                  )
                );
                onShowToast(`Order #${id} status updated!`);
              }}
              onDeleteOrder={(id) => {
                onUpdateOrders?.(orders.filter((o) => o.id !== id));
                onShowToast(`Order #${id} deleted`);
              }}
              onShipOrder={async (o) => {
                const res = await createShiprocketShipment({
                  orderId: o.id,
                  customerName: o.customer,
                  phone: o.phone,
                  address: o.location,
                  subTotal: o.amount,
                  items: Array.isArray(o.items) ? o.items : [],
                });
                if (res.ok) {
                  onUpdateOrders?.(
                    orders.map((x) =>
                      x.id === o.id
                        ? { ...x, shiprocketId: res.shipmentId, status: 'Out for Delivery' }
                        : x
                    )
                  );
                  onShowToast(`Nandas Dispatch ${res.shipmentId} created!`);
                } else {
                  onShowToast(`Dispatch: ${res.error}`);
                }
              }}
            />
          )}

          {/* Customers (image 38 & 39) */}
          {section === 'customers' && (
            <CustomersAdmin
              items={customers}
              onOpenModal={openUploadModal}
              onToggleActive={(id) =>
                onUpdateCustomers?.(
                  customers.map((x) => (x.id === id ? { ...x, active: !x.active } : x))
                )
              }
              onEdit={handleEditItem}
              onDelete={handleDeleteItem}
            />
          )}

          {/* Payments & Transactions (image 40 & 41) */}
          {section === 'payments' && (
            <PaymentsAdmin items={payments} onExportCsv={handleDownloadExcel} />
          )}

          {/* Delivery Partners Management */}
          {section === 'delivery' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><Truck size={16} /> Delivery Partners ({deliveryUsers.length})</span>
                <a href="/delivery" style={{ fontSize: 12, fontWeight: 700, color: '#1B8A2F' }}>
                  Open /delivery Portal &rarr;
                </a>
              </div>

              <form
                className="adm-crud-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!delivName.trim() || !delivUserId.trim() || !delivPass.trim()) return;
                  const newUser = {
                    id: `del-${Date.now()}`,
                    name: delivName.trim(),
                    userId: delivUserId.trim(),
                    phone: delivPhone.trim() || '+91 98765 43210',
                    password: delivPass.trim(),
                    zone: delivZone.trim() || 'All Zones',
                    active: true,
                    createdAt: new Date().toLocaleDateString('en-IN'),
                  };
                  const nextUsers = [newUser, ...deliveryUsers];
                  try {
                    localStorage.setItem('nandas_mart_delivery_users', JSON.stringify(nextUsers));
                  } catch { /* ignore */ }
                  onUpdateDeliveryUsers?.(nextUsers);
                  setDelivName('');
                  setDelivUserId('');
                  setDelivPhone('');
                  setDelivPass('');
                  onShowToast(`Delivery Partner ${newUser.userId} created!`);
                }}
              >
                <input
                  required
                  value={delivName}
                  onChange={(e) => setDelivName(e.target.value)}
                  placeholder="Partner Name (e.g. Ravi Kumar)"
                  className="addr-input"
                />
                <input
                  required
                  value={delivUserId}
                  onChange={(e) => setDelivUserId(e.target.value)}
                  placeholder="Delivery User ID (e.g. DEL-101)"
                  className="addr-input"
                />
                <input
                  value={delivPhone}
                  onChange={(e) => setDelivPhone(e.target.value)}
                  placeholder="Phone Number (+91 ...)"
                  className="addr-input"
                />
                <input
                  required
                  type="text"
                  value={delivPass}
                  onChange={(e) => setDelivPass(e.target.value)}
                  placeholder="Login Password"
                  className="addr-input"
                />
                <input
                  value={delivZone}
                  onChange={(e) => setDelivZone(e.target.value)}
                  placeholder="Delivery Zone (e.g. Tellapur)"
                  className="addr-input"
                />
                <button type="submit" className="adm-btn-primary" style={{ padding: '10px 14px', borderRadius: 10 }}>
                  + Create Delivery User
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
                {deliveryUsers.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: '1px solid #D9ECD0',
                      background: u.active !== false ? '#ffffff' : '#fef2f2',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#0A4D1A', fontSize: 13.5 }}>
                        {u.name} <span style={{ color: '#880E1F' }}>({u.userId})</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#4b5563' }}>
                        Phone: {u.phone} &bull; Zone: {u.zone} &bull; Pass: <code>{u.password}</code>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="order-action-btn"
                        style={{ padding: '5px 10px', fontSize: 11.5 }}
                        onClick={() =>
                          onUpdateDeliveryUsers?.(
                            deliveryUsers.map((x) => (x.id === u.id ? { ...x, active: x.active === false } : x))
                          )
                        }
                      >
                        {u.active !== false ? 'Active' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateDeliveryUsers?.(deliveryUsers.filter((x) => x.id !== u.id));
                          onShowToast('Delivery user removed');
                        }}
                        aria-label="Delete delivery user"
                      >
                        <Trash2 size={16} color="#dc2626" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Staff Management /staff (image 47) */}
          {section === 'staff' && (
            <StaffAdmin
              staffList={staffList}
              onCreateStaff={(s) => {
                setStaffList((prev) => [s, ...prev]);
                onShowToast('Staff member added!');
              }}
              onDeleteStaff={(id) => {
                setStaffList((prev) => prev.filter((x) => x.id !== id));
                onShowToast('Staff removed');
              }}
            />
          )}

          {/* Customer Support (image 44 & 45) */}
          {section === 'support' && (
            <SupportAdmin
              tickets={tickets}
              onResolveTicket={(id, ans) => {
                onResolveTicket(id, ans);
                onShowToast(`Ticket ${id} resolved!`);
              }}
              supportMessages={supportMessages}
              onSendChat={(txt) => {
                const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const next = [...supportMessages, { id: `adm-${Date.now()}`, sender: 'admin', text: txt.trim(), time: nowTime }];
                setSupportMessages(next);
                try { localStorage.setItem('nandas_mart_support_chat', JSON.stringify(next)); } catch { /* ignore */ }
                onShowToast('Reply sent!');
              }}
            />
          )}

          {/* Ratings & Reviews (image 46) */}
          {section === 'reviews' && (
            <ReviewsAdmin
              reviews={reviews}
              onDeleteReview={(id) => {
                setSectionItems((p) => ({ ...p, reviews: p.reviews.filter((r) => r.id !== id) }));
                onShowToast('Review removed');
              }}
            />
          )}

          {/* Offers & Coupons (Proper Coupon Management) */}
          {section === 'offers' && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span><BadgePercent size={16} /> Offers &amp; Coupons ({coupons.length})</span>
                <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
              </div>

              <form className="adm-crud-form" onSubmit={handleSaveCoupon}>
                <input
                  required
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
                  placeholder="Coupon Code (e.g. NANDAS20)"
                  className="addr-input"
                />
                <select
                  value={cpnType}
                  onChange={(e) => setCpnType(e.target.value)}
                  className="addr-input"
                >
                  <option>Flat ₹</option>
                  <option>Percentage %</option>
                </select>
                <input
                  required
                  type="number"
                  value={cpnValue}
                  onChange={(e) => setCpnValue(e.target.value)}
                  placeholder="Discount Value"
                  className="addr-input"
                />
                <input
                  type="number"
                  value={cpnMinOrder}
                  onChange={(e) => setCpnMinOrder(e.target.value)}
                  placeholder="Min Order (₹)"
                  className="addr-input"
                />
                <input
                  type="date"
                  value={cpnExpiry}
                  onChange={(e) => setCpnExpiry(e.target.value)}
                  className="addr-input"
                />
                <input
                  value={cpnDesc}
                  onChange={(e) => setCpnDesc(e.target.value)}
                  placeholder="Offer description..."
                  className="addr-input"
                />
                <button type="submit" className="adm-grow-btn">
                  <PlusCircle size={14} /> {editingCouponId ? 'Update Coupon' : 'Create Coupon'}
                </button>
                {editingCouponId && (
                  <button
                    type="button"
                    className="adm-cancel-btn"
                    onClick={() => {
                      setEditingCouponId(null);
                      setCpnCode('');
                      setCpnValue('');
                      setCpnDesc('');
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="adm-table-list">
                {coupons.map((c) => (
                  <div key={c.id} className="adm-coupon-card">
                    <div className="adm-coupon-badge">
                      <Tag size={14} color="#1B8A2F" />
                      <span>{c.code}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong className="adm-row-title">
                        {c.discountType === 'Flat ₹' ? `₹${c.discountValue} OFF` : `${c.discountValue}% OFF`} &bull; Min ₹{c.minOrder}
                      </strong>
                      <div className="adm-sub">{c.desc} &bull; Valid till {c.expiry}</div>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-edit-btn"
                        onClick={() => {
                          setEditingCouponId(c.id);
                          setCpnCode(c.code);
                          setCpnType(c.discountType);
                          setCpnValue(String(c.discountValue));
                          setCpnMinOrder(String(c.minOrder));
                          setCpnExpiry(c.expiry);
                          setCpnDesc(c.desc);
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => {
                          setCoupons((prev) => prev.filter((x) => x.id !== c.id));
                          onShowToast('Coupon deleted');
                        }}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Website Settings (image 48) */}
          {section === 'settings' && (
            <WebsiteSettingsAdmin
              settings={siteSettings}
              onSaveSettings={(next) => {
                onUpdateSettings(next);
                onShowToast('Website settings saved!');
              }}
              onPreviewSite={onExitAdmin}
            />
          )}

          {/* Remaining CRUD Sections */}
          {!['dashboard', 'categories', 'products', 'orders', 'customers', 'payments', 'catering', 'staff', 'support', 'reviews', 'settings', 'offers'].includes(section) && (
            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <span>{activeNavMeta?.label} ({currentItems.length})</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {section !== 'payments' && (
                    <button
                      type="button"
                      className="adm-grow-btn"
                      style={{ color: '#fff' }}
                      onClick={openUploadModal}
                    >
                      <PlusCircle size={14} /> Upload New
                    </button>
                  )}
                  <button type="button" onClick={() => handleNavClick('dashboard')}>&larr; Dashboard</button>
                </div>
              </div>

              <div className="adm-table-list">
                {currentItems.map((item) => (
                  <div key={item.id} className="adm-list-row">
                    {item.image && <img src={item.image} alt={item.title} className="adm-row-img" />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong className="adm-row-title">{item.title}</strong>
                      <div className="adm-sub">{item.subtitle}</div>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-edit-btn"
                        onClick={() => handleEditItem(item)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Upload New / Edit Popup Modal */}
      {crudModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setCrudModalOpen(false)}>
          <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>{editingId ? `Edit ${activeNavMeta?.label}` : `Upload New ${activeNavMeta?.label}`}</h2>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => setCrudModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="adm-modal-form" onSubmit={handleSaveItem}>
              <div className="adm-modal-img-row">
                <img
                  src={formImage || '/images/prod-urea.png'}
                  alt="Preview"
                  className="adm-modal-preview"
                />
                <label className="adm-upload-btn">
                  <Upload size={14} />
                  <span>{editingId ? 'Change Image' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleImageFile(e, setFormImage)}
                  />
                </label>
              </div>

              <label className="adm-modal-lbl">
                <span>Title / Name</span>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={`Enter ${activeNavMeta?.label} title...`}
                  className="addr-input"
                />
              </label>

              <label className="adm-modal-lbl">
                <span>Category / Section Group</span>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="addr-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title.replace(/\n/g, ' ')}
                    </option>
                  ))}
                </select>
              </label>

              {section === 'products' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label className="adm-modal-lbl">
                      <span>Selling Price (₹)</span>
                      <input
                        required
                        type="number"
                        min="1"
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        placeholder="e.g. 450"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>MRP (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={formMrp}
                        onChange={(e) => setFormMrp(e.target.value)}
                        placeholder="e.g. 500"
                        className="addr-input"
                      />
                    </label>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <label className="adm-modal-lbl">
                      <span>Weight / Pack Size</span>
                      <input
                        required
                        value={formWeight}
                        onChange={(e) => setFormWeight(e.target.value)}
                        placeholder="e.g. 50 Kg / 1 Ltr"
                        className="addr-input"
                      />
                    </label>
                    <label className="adm-modal-lbl">
                      <span>In Stock Qty</span>
                      <input
                        required
                        type="number"
                        min="0"
                        value={formStock}
                        onChange={(e) => setFormStock(e.target.value)}
                        placeholder="e.g. 50"
                        className="addr-input"
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 2px' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0A4D1A' }}>Product Status</span>
                    <button
                      type="button"
                      onClick={() => setFormActive((prev) => !prev)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: formActive ? '#1B8A2F' : '#880E1F',
                        color: '#ffffff',
                      }}
                    >
                      {formActive ? 'Active (Visible)' : 'Inactive (Hidden)'}
                    </button>
                  </div>
                </>
              ) : (
                <label className="adm-modal-lbl">
                  <span>Details / Subtitle</span>
                  <input
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                    placeholder="Enter description or subtitle..."
                    className="addr-input"
                  />
                </label>
              )}

              <div className="adm-modal-actions">
                <button
                  type="button"
                  className="adm-cancel-btn"
                  onClick={() => setCrudModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="adm-grow-btn">
                  <PlusCircle size={14} /> {editingId ? 'Save Changes' : 'Upload & Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
