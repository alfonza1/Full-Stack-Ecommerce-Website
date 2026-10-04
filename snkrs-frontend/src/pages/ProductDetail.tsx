import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitCompareArrows,
  Heart,
  Ruler,
  ShoppingBag,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { available, money, productById, products } from '../lib/catalog';
import { useShop } from '../state/ShopContext';
import { ProductCard, ProductImage } from '../components/ProductCard';
import { Modal } from '../components/Modal';
import { NotFound } from './Utility';

export function ProductDetail() {
  const { id } = useParams();
  const product = productById.get(id || '');
  const { state, add, toggle } = useShop();
  const [selection, setSelection] = useState<{ id: string; size: number } | null>(null);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [zoom, setZoom] = useState(false);
  if (!product) return <NotFound />;
  const size = selection?.id === product.id ? selection.size : null;
  const saved = state.saved.includes(product.id);
  const compared = state.compare.includes(product.id);
  const related = products
    .filter(
      (p) =>
        p.id !== product.id && (p.brand === product.brand || p.silhouette === product.silhouette),
    )
    .slice(0, 4);
  return (
    <div className="page-width product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/shop">Collection</Link>
        <span>/</span>
        <Link to={`/shop?brand=${encodeURIComponent(product.brand)}`}>{product.brand}</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>
      <div className="detail-layout">
        <div className="detail-visual">
          <span className="product-badge">{product.badge}</span>
          <button
            className="zoom-trigger"
            onClick={() => setZoom(true)}
            aria-label="Enlarge product photo"
          >
            <ProductImage product={product} eager />
            <span>
              Take a closer look <ArrowUpRight size={15} />
            </span>
          </button>
          <div className="photo-caption">
            <span>THE DETAILS MAKE THE DIFFERENCE.</span>
            <span>{product.sku}</span>
          </div>
        </div>
        <div className="detail-info">
          <span className="eyebrow">
            {product.brand} / {product.silhouette}
          </span>
          <h1>{product.name}</h1>
          <p className="detail-color">{product.colorway}</p>
          <p className="detail-price">
            {money(product.price)}{' '}
            {product.originalPrice && <del>{money(product.originalPrice)}</del>}
            <span>Demo price</span>
          </p>
          <p className="detail-description">{product.description}</p>
          <div className="size-heading">
            <h2>
              Select size <span>US men’s</span>
            </h2>
            <button className="text-button" onClick={() => setSizeGuide(true)}>
              <Ruler size={16} /> Size guide
            </button>
          </div>
          <div className="size-grid" role="group" aria-label="Select shoe size">
            {product.sizes.map((value) => (
              <button
                key={value}
                disabled={!available(product, value)}
                className={size === value ? 'selected' : ''}
                aria-pressed={size === value}
                aria-label={`US ${value}${available(product, value) ? '' : ' unavailable'}`}
                onClick={() => setSelection({ id: product.id, size: value })}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="size-hint">
            {size
              ? `US ${size} selected. Ready for your rotation.`
              : 'Choose an available size to add this pair.'}
          </p>
          <button
            className="button button-dark full-width"
            disabled={size === null}
            onClick={() => size !== null && add(product.id, size)}
          >
            <ShoppingBag size={18} /> Add to bag <ArrowRight size={18} />
          </button>
          <div className="detail-actions">
            <button
              className="button button-outline"
              aria-pressed={saved}
              onClick={() => toggle('saved', product.id)}
            >
              <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save pair'}
            </button>
            <button
              className="button button-outline"
              aria-pressed={compared}
              onClick={() => toggle('compare', product.id)}
            >
              {compared ? <Check size={17} /> : <GitCompareArrows size={17} />}Compare
            </button>
          </div>
          <details open>
            <summary>Details & materials</summary>
            <dl className="spec-list">
              <div>
                <dt>Style code</dt>
                <dd>{product.sku}</dd>
              </div>
              <div>
                <dt>Upper</dt>
                <dd>{product.material}</dd>
              </div>
              <div>
                <dt>Feel</dt>
                <dd>{product.cushion}</dd>
              </div>
            </dl>
          </details>
          <details>
            <summary>About this demo</summary>
            <p>
              No real purchases, payments or shipments. Prices and availability are illustrative.
              Sizes use a consistent US men’s scale across this curated collection.
            </p>
            <a href={product.sourceUrl} target="_blank" rel="noreferrer">
              View the reference listing <ArrowUpRight size={14} />
            </a>
          </details>
        </div>
      </div>
      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">KEEP EXPLORING</span>
            <h2>Same energy. Different pair.</h2>
          </div>
          <Link className="text-link" to="/shop">
            See the collection <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="product-grid featured-grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      {sizeGuide && (
        <Modal title="Find your fit" onClose={() => setSizeGuide(false)}>
          <p>
            All demo sizes are US men’s. This general conversion is a starting point; fit varies by
            brand and model.
          </p>
          <table className="size-table">
            <thead>
              <tr>
                <th>US men’s</th>
                <th>US women’s (approx.)</th>
              </tr>
            </thead>
            <tbody>
              {[6, 7, 8, 9, 10, 11, 12, 13].map((value) => (
                <tr key={value}>
                  <td>{value}</td>
                  <td>{value + 1.5}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small muted">
            Check the manufacturer’s own size guide before making a real purchase.
          </p>
        </Modal>
      )}
      {zoom && (
        <Modal
          title={`${product.name} — closer look`}
          className="photo-modal"
          onClose={() => setZoom(false)}
        >
          <ProductImage product={product} eager />
        </Modal>
      )}
    </div>
  );
}
