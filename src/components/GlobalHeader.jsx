import { Menu, Search, Bell, ShoppingCart } from 'lucide-react';

export default function GlobalHeader({
  cartCount = 0,
  notificationCount = 2,
  logoSrc,
  announcementText,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenCart,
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

      <div className="global-header-inner">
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

      {/* Smooth green wave */}
      <div className="gh-wave-wrap" aria-hidden="true">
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
