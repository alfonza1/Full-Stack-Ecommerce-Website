import { ArrowUpRight, Check, Heart, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { imageUrl, money, type Product } from '../lib/catalog';
import { useShop } from '../state/ShopContext';
import { useState } from 'react';

export function ProductImage({
  product,
  eager = false,
  className = '',
}: {
  product: Product;
  eager?: boolean;
  className?: string;
}) {
  const [failedId, setFailedId] = useState<string | null>(null);
  return failedId === product.id ? (
    <div className={`image-fallback ${className}`}>
      {product.name}
      <span>Photo unavailable</span>
    </div>
  ) : (
    <img
      className={className}
      src={imageUrl(product)}
      alt={`${product.brand} ${product.name} in ${product.colorway}`}
      loading={eager ? 'eager' : 'lazy'}
      width="1000"
      height="600"
      onError={() => setFailedId(product.id)}
    />
  );
}
export function ProductCard({ product }: { product: Product }) {
  const { state, toggle } = useShop();
  const saved = state.saved.includes(product.id);
  const compared = state.compare.includes(product.id);
  return (
    <article className="product-card">
      <div className="product-stage">
        <span className={`product-badge ${product.originalPrice ? 'sale-badge' : ''}`}>
          {product.originalPrice ? 'In the sale' : product.badge}
        </span>
        <button
          className={`icon-button save-button ${saved ? 'is-saved' : ''}`}
          aria-label={`${saved ? 'Unsave' : 'Save'} ${product.name} ${product.colorway}`}
          aria-pressed={saved}
          onClick={() => toggle('saved', product.id)}
        >
          <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <Link to={`/products/${product.id}`} className="product-image-link">
          <ProductImage product={product} />
          <span className="view-pair">
            View pair <ArrowUpRight size={16} />
          </span>
        </Link>
      </div>
      <div className="product-copy">
        <p className="product-brand">{product.brand}</p>
        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <p className="muted product-color">{product.colorway}</p>
        <div className="product-bottom">
          <span className="price">
            {money(product.price)}{' '}
            {product.originalPrice && <del>{money(product.originalPrice)}</del>}
          </span>
          <button
            className="compare-button"
            aria-pressed={compared}
            aria-label={`${compared ? 'Remove' : 'Compare'} ${product.name} ${product.colorway}`}
            onClick={() => toggle('compare', product.id)}
          >
            {compared ? <Check size={14} /> : <Plus size={14} />} Compare
          </button>
        </div>
      </div>
    </article>
  );
}
