import { Heart, ShoppingCart, Star, Flame, Award, TrendingUp, Crown } from 'lucide-react';

function BadgeIcon({ type }) {
  switch (type) {
    case 'red':
      return <Crown size={10} />;
    case 'gold':
      return <Award size={10} />;
    case 'green':
      return <TrendingUp size={10} />;
    default:
      return <Flame size={10} />;
  }
}

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}) {
  const badgeLabel = product.badge || 'Genuine';
  const badgeClass =
    product.badgeType === 'red'
      ? 'nm-badge-red'
      : product.badgeType === 'gold'
        ? 'nm-badge-gold'
        : 'nm-badge-green';

  return (
    <div
      className="product-card"
      onClick={() => onSelectProduct && onSelectProduct(product)}
      role="button"
      tabIndex={0}
    >
      <div className="product-card-top">
        <span className={`nm-product-badge ${badgeClass}`}>
          <BadgeIcon type={product.badgeType} />
          {badgeLabel}
        </span>
        {product.addedByAdmin && (
          <span className="nm-blink-badge">NEW</span>
        )}
        <button
          type="button"
          className="wishlist-btn"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={15}
            color={isWishlisted ? '#C81E1E' : '#4b5563'}
            fill={isWishlisted ? '#C81E1E' : 'none'}
          />
        </button>
      </div>

      <div className="product-img-box">
        <img src={product.image} alt={product.name} className="product-img" loading="lazy" />
      </div>

      <div className="product-name">{product.name}</div>
      <div className="product-rating-row">
        <Star size={11} fill="#F59E0B" color="#F59E0B" />
        <span className="product-rating-val">{product.rating || 4.7}</span>
        <span className="product-rating-count">
          ({(product.reviewCount || 420).toLocaleString('en-IN')})
        </span>
      </div>

      <div className="product-price-row">
        <span className="product-price">₹{product.price.toLocaleString('en-IN')}</span>
        <span className="product-mrp">₹{product.mrp.toLocaleString('en-IN')}</span>
      </div>

      <button
        type="button"
        className="add-cart-btn"
        onClick={(e) => {
          e.stopPropagation();
          onAddToCart(product);
        }}
      >
        <ShoppingCart size={13} />
        Add to Cart
      </button>
    </div>
  );
}
