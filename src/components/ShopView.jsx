import { useState } from 'react';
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
    <div>
      {/* Shop Top Banner */}
      <div className="shop-hero">
        <div className="shop-hero-text">
          <h2>
            Nandas Mart
            <span>Agri Inputs</span>
          </h2>
          <p>Genuine &bull; High Yield &bull; Farm Solutions</p>
        </div>
        <img src="/images/cat-fertilizers.png" alt="Nandas Mart Agri Inputs" className="shop-hero-img" />
      </div>

      {/* Category Pills */}
      <div className="shop-cat-strip">
        {SHOP_TOP_CATEGORIES.map((item) => (
          <button
            key={item.id}
            className={`shop-cat-pill ${selectedCategory === item.id ? 'active' : ''}`}
            onClick={() => {
              onSelectCategory(item.id);
              setSubFilter('All');
            }}
          >
            <img
              src={CATEGORY_THUMBS[item.id] || '/images/cat-fertilizers.png'}
              alt={item.label.replace(/\n/g, ' ')}
              className="shop-cat-thumb"
            />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Shop Products Header + Sort */}
      <div className="shop-controls-row">
        <h2 className="section-title">Shop Agri Products</h2>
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
      <div className="subfilter-strip">
        {SHOP_SUB_FILTERS.map((pill) => (
          <button
            key={pill}
            className={`subfilter-pill ${subFilter === pill ? 'active' : ''}`}
            onClick={() => setSubFilter(pill)}
          >
            <img
              src={SUBFILTER_THUMBS[pill] || '/images/hero-bg.png'}
              alt={pill}
              className="subfilter-thumb"
            />
            <span>{pill}</span>
          </button>
        ))}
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
