import { ArrowRight, Leaf } from 'lucide-react';
import { ALL_CATEGORIES } from '../data/mockData';

export default function CategoriesView({ categories = ALL_CATEGORIES, onSelectCategory }) {
  return (
    <div className="nm-cat-page">
      {/* Bright Agri Categories Hero Banner matching image copy 23/25 */}
      <div
        className="nm-cat-hero"
        style={{ backgroundImage: "url('/images/hero-slide-2.png')" }}
      >
        <div className="nm-cat-hero-grad" />
        <div className="nm-cat-hero-content">
          <div className="nm-cat-hero-leaf" aria-hidden="true">
            <Leaf size={18} color="#1B8A2F" fill="#1B8A2F" />
          </div>
          <h1 className="nm-cat-hero-title">
            <span className="green">Agri</span>{' '}
            <span className="maroon">Categories</span>
          </h1>
          <p className="nm-cat-hero-sub">
            Everything Your Farm Needs
            <br />
            in One Place
          </p>
        </div>
      </div>

      {/* 2-Column Maroon-Wave Category Cards matching image copy 25 */}
      <div className="nm-cat-grid">
        {categories
          .filter((c) => c.active !== false)
          .map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="nm-cat-card"
              onClick={() => onSelectCategory(cat.id)}
            >
              <span className="nm-cat-corner-leaf" aria-hidden="true">
                <Leaf size={14} color="#39A900" fill="#39A900" />
              </span>
              <div className="nm-cat-img-wrap">
                <img
                  src={cat.image}
                  alt={cat.title.replace(/\n/g, ' ')}
                  className="nm-cat-img"
                  loading="lazy"
                />
              </div>
              <div className="nm-cat-wave-footer">
                <svg className="nm-cat-wave-svg" viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0,18 Q55,0 120,10 T200,6 L200,22 L0,22 Z" fill="#880E1F" />
                </svg>
                <span className="nm-cat-card-title">{cat.title}</span>
                <span className="nm-cat-arrow-btn">
                  <ArrowRight size={13} strokeWidth={2.6} />
                </span>
              </div>
            </button>
          ))}
      </div>
    </div>
  );
}
