import { ArrowRight, Download, GitCompareArrows, Heart, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard, ProductImage } from '../components/ProductCard';
import { money, productById, type Product } from '../lib/catalog';
import { downloadJson, MAX_COMPARISON } from '../lib/store';
import { useShop } from '../state/ShopContext';

export function Saved() {
  const { state } = useShop();
  const saved = state.saved.map((id) => productById.get(id)!);
  return (
    <div className="page-width collection-page">
      <div className="page-heading heading-with-action">
        <div>
          <span className="eyebrow">YOUR PERSONAL SHORTLIST</span>
          <h1>Keep the good ones close.</h1>
          <p>
            {saved.length} saved {saved.length === 1 ? 'pair' : 'pairs'}. A rotation with your name
            on it.
          </p>
        </div>
        {saved.length > 0 && (
          <button
            className="button button-outline"
            onClick={() =>
              downloadJson(
                { version: 1, exportedAt: new Date().toISOString(), collection: saved },
                'snkrs-collection.json',
              )
            }
          >
            <Download size={17} /> Export collection
          </button>
        )}
      </div>
      {saved.length ? (
        <div className="product-grid featured-grid">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={38} />
          <h2>A little space for your favorites.</h2>
          <p>Tap the heart on any sneaker to start your shortlist. It stays in this browser.</p>
          <Link className="button button-dark" to="/shop">
            Find something worth saving <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </div>
  );
}

export function Compare() {
  const { state, toggle } = useShop();
  const compared = state.compare.map((id) => productById.get(id)!);
  const rows: [string, (product: Product) => string][] = [
    ['Demo price', (p) => money(p.price)],
    ['Colorway', (p) => p.colorway],
    ['Silhouette', (p) => p.silhouette],
    ['Materials', (p) => p.material],
    ['Feel', (p) => p.cushion],
    ['Style', (p) => p.tags.join(' · ')],
    [
      'Available US sizes',
      (p) => p.sizes.filter((size) => !p.unavailableSizes.includes(size)).join(', '),
    ],
  ];
  return (
    <div className="page-width collection-page">
      <div className="page-heading">
        <span className="eyebrow">
          SIDE BY SIDE / {compared.length} OF {MAX_COMPARISON} PAIRS
        </span>
        <h1>Tough choice. Clearer picture.</h1>
        <p>The details that help you decide what belongs in your rotation.</p>
      </div>
      {compared.length ? (
        <>
          <div
            className="compare-scroll"
            tabIndex={0}
            role="region"
            aria-label="Sneaker comparison table"
          >
            <table className="compare-table">
              <caption className="sr-only">Compare selected sneakers</caption>
              <thead>
                <tr>
                  <th scope="col">Your shortlist</th>
                  {compared.map((product) => (
                    <th scope="col" key={product.id}>
                      <button
                        className="icon-button compare-remove"
                        aria-label={`Remove ${product.name} from comparison`}
                        onClick={() => toggle('compare', product.id)}
                      >
                        <X size={18} />
                      </button>
                      <Link to={`/products/${product.id}`}>
                        <ProductImage product={product} />
                        <span className="eyebrow">{product.brand}</span>
                        <h2>{product.name}</h2>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {compared.map((product) => (
                      <td key={product.id}>{value(product)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Make your pick</th>
                  {compared.map((product) => (
                    <td key={product.id}>
                      <Link className="button button-dark" to={`/products/${product.id}`}>
                        Choose size <ArrowRight size={16} />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {compared.length < MAX_COMPARISON && (
            <Link className="button button-outline compare-add" to="/shop">
              Add another pair <ArrowRight size={17} />
            </Link>
          )}
        </>
      ) : (
        <div className="empty-state">
          <GitCompareArrows size={38} />
          <h2>Let the details do the talking.</h2>
          <p>Use “Compare” on any product card to line up as many as three pairs.</p>
          <Link className="button button-dark" to="/shop">
            Choose your contenders <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </div>
  );
}
