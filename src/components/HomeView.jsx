import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Truck,
  Headphones,
  CreditCard,
  Sprout,
  TrendingUp,
  Leaf,
  LayoutGrid,
  Star,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  BOTTLE_PRODUCT_IDS,
  HOME_FAQS,
  PRODUCTS,
} from '../data/mockData';
import ProductCard from './ProductCard';
import HomeFooter from './HomeFooter';

export default function HomeView({
  products = PRODUCTS,
  categories = ALL_CATEGORIES,
  wishlist,
  reviews,
  siteSettings,
  onSubmitReview,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onNavigate,
  onSelectCategory,
  onOpenSearch,
  onOpenPolicy,
}) {
  const faqRef = useRef(null);
  const revListRef = useRef(null);
  const [isPausedRev, setIsPausedRev] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [heroSlide, setHeroSlide] = useState(0);

  const HERO_SLIDES = [
    {
      titleGreen: siteSettings?.heroTitleGreen || 'Complete',
      titleDark: 'Farm Solutions',
      titleRed: siteSettings?.heroTitleBrown || 'for Higher Yields',
      image: '/images/hero-slide-1.png',
      cta: 'Shop Now',
      action: () => onNavigate('shop'),
    },
    {
      titleGreen: 'Healthy Soil,',
      titleDark: 'Stronger Plants &',
      titleRed: 'Certified Seeds',
      image: '/images/hero-slide-2.png',
      cta: 'Explore Seeds',
      action: () => onSelectCategory('seeds'),
    },
    {
      titleGreen: 'Smart Crop',
      titleDark: 'Protection &',
      titleRed: 'Farm Care',
      image: '/images/hero-slide-3.png',
      cta: 'View Crop Care',
      action: () => onSelectCategory('pesticides'),
    },
  ];

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    const el = revListRef.current;
    if (!el || reviews.length <= 1 || isPausedRev) return undefined;

    const timer = setInterval(() => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      if (el.scrollLeft >= maxScroll - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 225, behavior: 'smooth' });
      }
    }, 2600);

    return () => clearInterval(timer);
  }, [reviews.length, isPausedRev]);

  const activeProducts = products.filter((p) => p.active !== false);
  const activeCategories = categories.filter((c) => c.active !== false);
  const featuredProducts = activeProducts.filter((p) => p.featured || p.addedByAdmin);
  const cropCareProducts = activeProducts.filter((p) => BOTTLE_PRODUCT_IDS.includes(p.id));

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewText.trim()) return;
    onSubmitReview({
      name: reviewerName.trim(),
      rating: reviewRating,
      comment: reviewText.trim(),
    });
    setReviewerName('');
    setReviewRating(5);
    setReviewText('');
    setShowReviewForm(false);
  };

  return (
    <div className="home-page">
      {/* 1. Dynamic Hero Slider matching image.png */}
      <section
        className="hero-banner"
        style={{ backgroundImage: `url('${HERO_SLIDES[heroSlide].image}')` }}
      >
        <div className="hero-overlay-grad" />
        <div className="hero-content">
          <div className="hero-title-green">{HERO_SLIDES[heroSlide].titleGreen}</div>
          <div className="hero-title-dark">{HERO_SLIDES[heroSlide].titleDark}</div>
          <div className="hero-title-red">{HERO_SLIDES[heroSlide].titleRed}</div>

          <div className="hero-badges-row">
            <span className="hero-mini-badge">
              <Leaf size={12} color="#1B8A2F" /> Healthy Soil
            </span>
            <span className="hero-mini-badge">
              <Sprout size={12} color="#1B8A2F" /> Stronger Plants
            </span>
            <span className="hero-mini-badge">
              <TrendingUp size={12} color="#1B8A2F" /> Better Harvest
            </span>
          </div>

          <button className="hero-cta" onClick={HERO_SLIDES[heroSlide].action}>
            {HERO_SLIDES[heroSlide].cta} <ArrowRight size={14} />
          </button>
        </div>

        <div className="hero-dots" aria-hidden="true">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.titleGreen}
              type="button"
              className={`hero-dot ${heroSlide === idx ? 'active' : ''}`}
              onClick={() => setHeroSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 2. Search Bar (NO mic icon as requested!) */}
      <div className="home-search-wrap">
        <button
          type="button"
          className="home-search-bar"
          onClick={onOpenSearch}
          aria-label="Search fertilizers, pesticides, seeds, tools"
        >
          <Search size={18} color="#374151" />
          <span>Search for fertilizers, pesticides, seeds, tools &amp; more...</span>
        </button>
      </div>

      {/* 3. Shop by Categories matching image copy 24.png */}
      <section className="section-block">
        <div className="nm-shop-sec-divider" style={{ paddingLeft: 0, paddingRight: 0 }}>
          <span className="line" />
          <Leaf size={15} color="#1B8A2F" fill="#1B8A2F" />
          <h2>Shop by Categories</h2>
          <span className="line" />
          <button className="view-all-btn" onClick={() => onNavigate('categories')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="quick-cat-grid">
          {activeCategories.slice(0, 9).map((cat) => (
            <button
              key={cat.id}
              className="quick-cat-card nm-home-cat-card"
              onClick={() => onSelectCategory(cat.id)}
            >
              <span className="nm-home-corner-leaf" aria-hidden="true">
                <Leaf size={10} color="#39A900" fill="#39A900" />
              </span>
              <div className="quick-cat-img-box">
                <img src={cat.image} alt={cat.title.replace(/\n/g, ' ')} className="quick-cat-img" />
              </div>
              <div className="nm-home-wave-footer">
                <svg className="nm-home-wave-svg" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0,11 Q35,0 72,7 T120,4 L120,14 L0,14 Z" fill="#880E1F" />
                </svg>
                <span className="quick-cat-label nm-home-cat-bar">{cat.title.replace(/\n/g, ' ')}</span>
              </div>
            </button>
          ))}
          <button
            className="quick-cat-card nm-home-cat-card"
            onClick={() => onNavigate('categories')}
          >
            <div className="quick-cat-img-box quick-cat-all-box">
              <LayoutGrid size={24} color="#1B8A2F" strokeWidth={2.2} />
            </div>
            <div className="nm-home-wave-footer">
              <svg className="nm-home-wave-svg" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,11 Q35,0 72,7 T120,4 L120,14 L0,14 Z" fill="#880E1F" />
              </svg>
              <span className="quick-cat-label nm-home-cat-bar">All Categories</span>
            </div>
          </button>
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">
            <ShieldCheck size={17} color="#1B8A2F" />
            Featured Products
          </h2>
          <button className="view-all-btn" onClick={() => onNavigate('shop')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* 5. Trust Strip (matching image.png) */}
      <section className="section-block" style={{ paddingTop: 4, paddingBottom: 6 }}>
        <div className="trust-strip" aria-label="Our Promises">
          <div className="trust-item">
            <div className="trust-icon">
              <ShieldCheck size={20} strokeWidth={2} />
            </div>
            <div className="trust-label">100% Genuine Products</div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <Truck size={20} strokeWidth={2} />
            </div>
            <div className="trust-label">Fast &amp; Safe Delivery</div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <Headphones size={20} strokeWidth={2} />
            </div>
            <div className="trust-label">Expert Farm Support</div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <CreditCard size={20} strokeWidth={2} />
            </div>
            <div className="trust-label">Secure Payments</div>
          </div>
        </div>
      </section>

      {/* 6. Smart Farming Promotional Banner (matching image.png) */}
      <section className="smart-farming-banner" onClick={() => onNavigate('shop')}>
        <div className="sf-left">
          <div className="sf-leaf-icon">
            <Leaf size={26} color="#76E03A" fill="#76E03A" />
          </div>
          <div>
            <div className="sf-title">
              Smart Farming
              <span>with Right Inputs</span>
            </div>
            <div className="sf-sub">Nutrient | Protection | Productivity</div>
          </div>
        </div>
        <img
          src="/images/smart-farming-bg.png"
          alt="Smart Farming Tractor"
          className="sf-right-img"
        />
      </section>

      {/* 7. Crop Care & Liquid Nutrition */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Crop Care &amp; Liquid Nutrition</h2>
          <button className="view-all-btn" onClick={() => onSelectCategory('pesticides')}>
            View All <ArrowRight size={14} />
          </button>
        </div>

        <div className="product-grid">
          {cropCareProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* 8. Farmer Reviews */}
      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Farmer Reviews</h2>
          <button
            type="button"
            className="view-all-btn"
            onClick={() => setShowReviewForm((prev) => !prev)}
          >
            {showReviewForm ? 'Close' : '+ Write Review'}
          </button>
        </div>

        {showReviewForm && (
          <form className="review-form-card" onSubmit={handleReviewSubmit}>
            <input
              required
              className="addr-input"
              placeholder="Your Name (e.g. Ramesh)"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0A4D1A' }}>Rating:</span>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setReviewRating(num)}
                  style={{ padding: 2 }}
                >
                  <Star
                    size={16}
                    fill={num <= reviewRating ? '#F59E0B' : 'none'}
                    color={num <= reviewRating ? '#F59E0B' : '#9ca3af'}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={2}
              className="addr-input"
              placeholder="Share your experience with Nandas Mart..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <button type="submit" className="add-cart-btn" style={{ padding: '9px' }}>
              Submit Review
            </button>
          </form>
        )}

        <div
          ref={revListRef}
          className="reviews-scroll"
          onMouseEnter={() => setIsPausedRev(true)}
          onMouseLeave={() => setIsPausedRev(false)}
        >
          {reviews.map((rev) => (
            <div key={rev.id} className="rev-card">
              <div className="rev-top">
                <strong className="rev-name">{rev.name}</strong>
                <span className="rev-stars">
                  {'★'.repeat(rev.rating)}
                </span>
              </div>
              <p className="rev-comment">&ldquo;{rev.comment}&rdquo;</p>
              <div className="rev-date">{rev.date}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FAQs */}
      <section className="section-block" ref={faqRef}>
        <div className="section-header">
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>
        <div className="faq-list">
          {HOME_FAQS.map((item, idx) => {
            const open = openFaqIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-q"
                  onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {open && <div className="faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Footer */}
      <HomeFooter
        siteSettings={siteSettings}
        categories={activeCategories}
        onNavigate={onNavigate}
        onSelectCategory={onSelectCategory}
        onOpenPolicy={onOpenPolicy}
        onScrollToFaq={() => faqRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />
    </div>
  );
}
