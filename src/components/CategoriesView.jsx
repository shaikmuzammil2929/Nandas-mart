import {
  ArrowRight,
  Leaf,
  Wheat,
  Utensils,
  Milk,
  Sprout,
  Droplet,
  Package,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/mockData';

function CategoryIcon({ type }) {
  switch (type) {
    case 'wheat':
      return <Wheat size={15} />;
    case 'utensils':
      return <Utensils size={15} />;
    case 'milk':
      return <Milk size={15} />;
    case 'jar':
      return <Package size={15} />;
    case 'grains':
      return <Sprout size={15} />;
    case 'droplet':
      return <Droplet size={15} />;
    default:
      return <Leaf size={15} />;
  }
}

export default function CategoriesView({ categories = ALL_CATEGORIES, onSelectCategory }) {
  return (
    <div>
      <div
        className="categories-banner nm-bright-banner"
        style={{ backgroundImage: "url('/images/hero-slide-2.png')" }}
      >
        <div className="wood-sign">Agri Categories</div>
      </div>

      <div className="categories-grid">
        {categories
          .filter((c) => c.active !== false)
          .map((cat) => (
            <button
              key={cat.id}
              className="category-card"
              onClick={() => onSelectCategory(cat.id)}
            >
              <img
                src={cat.image}
                alt={cat.title.replace(/\n/g, ' ')}
                className="category-card-img"
              />
              <div className="category-card-info">
                <div className="category-icon-circle">
                  <CategoryIcon type={cat.icon} />
                </div>
                <div className="category-card-title">{cat.title}</div>
                <div className="category-arrow-circle">
                  <ArrowRight size={13} strokeWidth={2.5} />
                </div>
              </div>
            </button>
          ))}
      </div>
    </div>
  );
}
