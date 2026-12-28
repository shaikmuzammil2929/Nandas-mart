import { useState } from 'react';
import { LayoutGrid, ShoppingCart, Leaf, Sprout, Droplet, Wrench, Shield } from 'lucide-react';
import { PRODUCTS, SHOP_SUB_FILTERS, SHOP_TOP_CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';

const CATEGORY_THUMBS = {
  all: '/images/hero-slide-1.png',
  fertilizers: '/images/categories/fertilizers.png',
  pesticides: '/images/categories/pesticides.png',
  'soil-health': '/images/categories/soil-plant-health.png',
  seeds: '/images/categories/crop-seeds.png',
  nutrition: '/images/categories/plant-nutrition.png',
  'crop-care': '/images/categories/crop-care.png',
  irrigation: '/images/categories/irrigation-solutions.png',
  tools: '/images/categories/farm-tools.png',
  infrastructure: '/images/categories/farm-infrastructure.png',
};

const SUBFILTER_THUMBS = {
  All: '/images/hero-bg.png',
  Fertilizers: '/images/prod-urea.png',
  Pesticides: '/images/prod-insecticide.png',
  Seeds: '/images/cat-seeds.png',
  Nutrition: '/images/cat-nutrition.png',
  Tools: '/images/cat-tools.png',
};

export default function ShopView({
  products = PRODUCTS,
  selectedCategory,
  onSelectCategory,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}) {
  const [subFilter, setSubFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popular');

  const filtered = products
    .filter((p) => {
      if (p.active === false) return false;
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      const subMatch = subFilter === 'All' || p.subFilter === subFilter;
      return catMatch && subMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return (a.popularRank || 99) - (b.popularRank || 99);
    });

  return (
    <div className="nm-shop-page">
      {/* Shop Top Banner matching image copy 24.png */}
      <div
        className="nm-shop-hero"
        style={{ backgroundImage: "url('/images/hero-slide-1.png')" }}
      >
        <div className="nm-shop-hero-grad" />
        <div className="nm-shop-hero-content">
          <div className="nm-shop-hero-title">
            Nandas Mart <Leaf size={18} color="#1B8A2F" fill="#1B8A2F" />
            <span>Agri Inputs</span>
          </div>
          <div className="nm-shop-hero-pill">
            Genuine &bull; High Yield &bull; Farm Solutions
          </div>
        </div>
      </div>

      {/* Divider Title: Shop by Category */}
      <div className="nm-shop-sec-divider">
        <span className="line" />
        <Leaf size={15} color="#1B8A2F" fill="#1B8A2F" />
        <h2>Shop by Category</h2>
        <span className="line" />
      </div>

      {/* 4-Column Maroon-Footer Category Grid matching image copy 24.png */}
      <div className="nm-shop-cat-grid">
        {SHOP_TOP_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nm-shop-cat-card ${selectedCategory === item.id ? 'active' : ''}`}
            onClick={() => {
              onSelectCategory(item.id);
              setSubFilter('All');
            }}
          >
            <div className="nm-shop-cat-img-box">
              {item.id === 'all' ? (
                <LayoutGrid size={28} color="#1B8A2F" strokeWidth={2.2} />
              ) : (
                <img
                  src={CATEGORY_THUMBS[item.id] || '/images/categories/fertilizers.png'}
                  alt={item.label.replace(/\n/g, ' ')}
                  className="nm-shop-cat-img"
                />
              )}
            </div>
            <div className="nm-shop-cat-bar">{item.label.replace(/\n/g, ' ')}</div>
          </button>
        ))}
      </div>

      {/* Shop Products Header + Sort */}
      <div className="shop-controls-row">
        <h2 className="section-title" style={{ color: '#880E1F' }}>
          <ShoppingCart size={17} color="#111827" />
          Shop Agri Products
        </h2>
        <div className="sort-select-wrap">
          <span>Sort By:</span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
          >
            <option value="popular">Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Sub-filter Pills */}
      <div className="nm-subfilter-row">
        {SHOP_SUB_FILTERS.map((pill) => {
          const Icon =
            pill === 'All'
              ? LayoutGrid
              : pill === 'Fertilizers'
                ? Leaf
                : pill === 'Pesticides'
                  ? Shield
                  : pill === 'Seeds'
                    ? Sprout
                    : pill === 'Nutrition'
                      ? Droplet
                      : Wrench;
          return (
            <button
              key={pill}
              type="button"
              className={`nm-subfilter-chip ${subFilter === pill ? 'active' : ''}`}
              onClick={() => setSubFilter(pill)}
            >
              <Icon size={13} />
              <span>{pill}</span>
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      <div className="section-block" style={{ paddingTop: 2, paddingBottom: 14 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px 12px', color: '#4b5563', fontSize: 13 }}>
            No products found in this filter.{' '}
            <button
              style={{ color: '#1B8A2F', fontWeight: 700, textDecoration: 'underline' }}
              onClick={() => {
                onSelectCategory('all');
                setSubFilter('All');
              }}
            >
              Show All
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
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
        )}
      </div>
    </div>
  );
}
