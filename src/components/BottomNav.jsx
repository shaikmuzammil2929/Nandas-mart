import { Home, LayoutGrid, ShoppingCart, Box, User } from 'lucide-react';

export default function BottomNav({ activeTab, onChangeTab }) {
  return (
    <div className="bottom-nav-wrap">
      {/* Smooth green organic curved wave along the top edge */}
      <div className="bn-wave-bg" aria-hidden="true">
        <svg viewBox="0 0 480 34" preserveAspectRatio="none" className="bn-wave-svg">
          <path
            d="M0,14 C48,2 96,22 150,14 C196,7 220,19 240,19 C260,19 284,7 330,14 C384,22 432,2 480,14 L480,34 L0,34 Z"
            fill="#F4FAF1"
          />
          <path
            d="M0,14 C48,2 96,22 150,14 C196,7 220,19 240,19 C260,19 284,7 330,14 C384,22 432,2 480,14"
            fill="none"
            stroke="#1B8A2F"
            strokeWidth="2.2"
          />
        </svg>
      </div>

      <nav className="bottom-nav" aria-label="Primary Navigation">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onChangeTab('home')}
        >
          <Home
            size={21}
            strokeWidth={activeTab === 'home' ? 2.3 : 1.9}
            fill={activeTab === 'home' ? '#1B8A2F' : 'none'}
            color={activeTab === 'home' ? '#1B8A2F' : '#16301B'}
          />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => onChangeTab('categories')}
        >
          <LayoutGrid
            size={21}
            strokeWidth={activeTab === 'categories' ? 2.3 : 1.9}
            color={activeTab === 'categories' ? '#1B8A2F' : '#16301B'}
          />
          <span>Categories</span>
        </button>

        <button
          type="button"
          className={`nav-shop-btn ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => onChangeTab('shop')}
          aria-label="Shop"
        >
          <div className="nav-shop-ring">
            <div className="nav-shop-circle">
              <ShoppingCart size={22} strokeWidth={2.2} color="#FFFFFF" />
            </div>
          </div>
          <span className="nav-shop-label">Shop</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => onChangeTab('orders')}
        >
          <Box
            size={21}
            strokeWidth={activeTab === 'orders' ? 2.3 : 1.9}
            color={activeTab === 'orders' ? '#1B8A2F' : '#16301B'}
          />
          <span>My Orders</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => onChangeTab('account')}
        >
          <User
            size={21}
            strokeWidth={activeTab === 'account' ? 2.3 : 1.9}
            color={activeTab === 'account' ? '#1B8A2F' : '#16301B'}
          />
          <span>Account</span>
        </button>
      </nav>
    </div>
  );
}
