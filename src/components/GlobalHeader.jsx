import {
  Menu,
  Search,
  Bell,
  ShoppingCart,
  MapPin,
  ChevronDown,
  User,
  LayoutGrid,
  Tag,
} from 'lucide-react';

export default function GlobalHeader({
  cartCount = 0,
  notificationCount = 2,
  logoSrc,
  announcementText,
  location = 'Tellapur, Hyderabad – 502032',
  activeTab = 'home',
  selectedCategory = 'all',
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenCart,
  onOpenLocation,
  onNavigate,
  onSelectCategory,
  onLogoClick,
}) {
  const ticker =
    announcementText ||
    'AGRI PRODUCTS • SOIL & PLANT HEALTH • FARM SOLUTIONS • Use Code NANDAS20 for ₹20 OFF • Free Delivery on Bulk Farm Orders';

  return (
    <header className="global-header">
      {/* Top Scrolling Advertisement Bar */}
      <div className="gh-ad-ticker" aria-label="Promotions">
        <div className="gh-ad-track">
          <span>{ticker}</span>
          <span aria-hidden="true">{ticker}</span>
        </div>
      </div>

      {/* Mobile Header (< 768px) */}
      <div className="global-header-inner gh-mobile-only">
        <div className="global-header-left">
          <button
            type="button"
            className="gh-icon-btn gh-circle-btn"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={21} strokeWidth={2.3} color="#0A4D1A" />
          </button>
        </div>

        <button
          type="button"
          className="gh-logo-btn"
          onClick={onLogoClick}
          aria-label="Nandas Mart Home"
        >
          <img
            src={logoSrc || '/images/logo.png'}
            alt="Nandas Mart — Agri Products | Soil & Plant Health | Farm Solutions"
            className="gh-logo-img"
          />
        </button>

        <div className="global-header-right">
          <button
            type="button"
            className="gh-icon-btn gh-circle-btn"
            onClick={onOpenSearch}
            aria-label="Search products"
          >
            <Search size={19} strokeWidth={2.2} color="#0A4D1A" />
          </button>

          <button
            type="button"
            className="gh-icon-btn gh-circle-btn"
            onClick={onOpenNotifications}
            aria-label="Notifications"
          >
            <Bell size={19} strokeWidth={2.2} color="#0A4D1A" />
            {notificationCount > 0 && (
              <span className="gh-cart-badge gh-notif-badge">{notificationCount}</span>
            )}
          </button>

          <button
            type="button"
            className="gh-icon-btn gh-circle-btn"
            onClick={onOpenCart}
            aria-label="Shopping cart"
          >
            <ShoppingCart size={19} strokeWidth={2.2} color="#0A4D1A" />
            {cartCount > 0 && <span className="gh-cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Desktop Header (>= 768px) matching image copy 36/37/38/39 */}
      <div className="gh-desktop-only">
        <div className="gh-desk-main">
          <div className="gh-desk-left">
            <button
              type="button"
              className="gh-logo-btn"
              onClick={onLogoClick}
              aria-label="Nandas Mart Home"
            >
              <img
                src={logoSrc || '/images/logo.png'}
                alt="Nandas Mart"
                className="gh-logo-img"
              />
            </button>

            <button
              type="button"
              className="gh-desk-loc"
              onClick={onOpenLocation}
            >
              <MapPin size={17} color="#1B8A2F" />
              <div className="gh-desk-loc-text">
                <small>Deliver to</small>
                <span>{location.split('–')[0].trim()} <ChevronDown size={13} /></span>
              </div>
            </button>
          </div>

          <button
            type="button"
            className="gh-desk-search"
            onClick={onOpenSearch}
          >
            <span>Search for fertilizers, seeds and more</span>
            <span className="gh-desk-search-btn">
              <Search size={17} color="#ffffff" />
            </span>
          </button>

          <div className="gh-desk-actions">
            <button
              type="button"
              className="gh-desk-act-btn"
              onClick={() => onNavigate?.('account')}
            >
              <User size={19} color="#0A4D1A" />
              <span>My Account</span>
            </button>

            <button
              type="button"
              className="gh-desk-act-btn"
              onClick={onOpenNotifications}
              aria-label="Notifications"
            >
              <span className="gh-desk-badge-wrap">
                <Bell size={19} color="#0A4D1A" />
                {notificationCount > 0 && (
                  <span className="gh-cart-badge gh-notif-badge">{notificationCount}</span>
                )}
              </span>
            </button>

            <button
              type="button"
              className="gh-desk-act-btn"
              onClick={onOpenCart}
            >
              <span className="gh-desk-badge-wrap">
                <ShoppingCart size={19} color="#0A4D1A" />
                {cartCount > 0 && <span className="gh-cart-badge">{cartCount}</span>}
              </span>
              <span>Cart</span>
            </button>
          </div>
        </div>

        <nav className="gh-desk-subnav" aria-label="Desktop Navigation">
          <button
            type="button"
            className={`gh-desk-allcat ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => onNavigate?.('categories')}
          >
            <LayoutGrid size={16} color="#1B8A2F" />
            <span>All Categories</span>
            <ChevronDown size={14} />
          </button>

          <div className="gh-desk-links">
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => onNavigate?.('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'shop' && selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('all')}
            >
              Shop
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'shop' && selectedCategory === 'fertilizers' ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('fertilizers')}
            >
              Fertilizers
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'shop' && selectedCategory === 'pesticides' ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('pesticides')}
            >
              Pesticides
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'shop' && selectedCategory === 'soil-health' ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('soil-health')}
            >
              Soil Health
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'shop' && selectedCategory === 'seeds' ? 'active' : ''}`}
              onClick={() => onSelectCategory?.('seeds')}
            >
              Crop Seeds
            </button>
            <button
              type="button"
              className={`gh-desk-link ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => onNavigate?.('orders')}
            >
              My Orders
            </button>
          </div>

          <button
            type="button"
            className="gh-desk-offers"
            onClick={() => onNavigate?.('shop')}
          >
            <Tag size={15} />
            <span>Offers</span>
          </button>
        </nav>
      </div>

      {/* Smooth green wave */}
      <div className="gh-wave-wrap gh-mobile-only" aria-hidden="true">
        <svg viewBox="0 0 480 22" preserveAspectRatio="none" className="gh-wave-svg">
          <path
            d="M0,0 L480,0 L480,8 C425,18 355,4 280,12 C205,20 135,5 65,14 C30,18 10,13 0,10 Z"
            fill="#F4FAF1"
          />
          <path
            d="M0,10 C10,13 30,18 65,14 C135,5 205,20 280,12 C355,4 425,18 480,8"
            fill="none"
            stroke="#1B8A2F"
            strokeWidth="2"
          />
        </svg>
      </div>
    </header>
  );
}
