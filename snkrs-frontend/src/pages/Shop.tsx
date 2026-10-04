import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { brands, filterProducts, products } from '../lib/catalog';
import { ProductCard } from '../components/ProductCard';

export function Shop() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const filtered = filterProducts(params);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const active = [...params.entries()].filter(([key, value]) => key !== 'sort' && value);
  const title =
    params.get('sale') === 'true'
      ? 'Good pairs. Better prices.'
      : params.get('style') === 'Runner'
        ? 'The runner edit.'
        : params.get('style') === 'retro'
          ? 'Classics for a reason.'
          : 'Find your next pair.';
  return (
    <div className="page-width shop-page">
      <div className="page-heading">
        <span className="eyebrow">THE COLLECTION / {products.length} CURATED PAIRS</span>
        <h1>{title}</h1>
        <p>Wear what moves you. We’ll help you narrow it down.</p>
      </div>
      <div className="shop-toolbar">
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="Search collection"
            type="search"
            placeholder="Search sneaker, brand or color"
            value={params.get('q') || ''}
            onChange={(event) => update('q', event.target.value)}
            maxLength={120}
          />
        </div>
        <button
          className="button button-outline filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
        >
          <SlidersHorizontal size={16} /> Filters
        </button>
        <label className="sort-control">
          Sort by{' '}
          <select
            aria-label="Sort sneakers"
            value={params.get('sort') || ''}
            onChange={(event) => update('sort', event.target.value)}
          >
            <option value="">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </label>
      </div>
      <div className="shop-layout">
        <aside
          className={`filters ${showFilters ? 'filters-open' : ''}`}
          aria-label="Filter sneakers"
        >
          <div className="filter-heading">
            <h2>Filters</h2>
            <button className="text-button" onClick={() => setParams({})}>
              Reset all
            </button>
          </div>
          <fieldset>
            <legend>Brand</legend>
            <label className="radio-line">
              <input
                type="radio"
                name="brand"
                checked={!params.get('brand')}
                onChange={() => update('brand', '')}
              />
              All brands <span>{products.length}</span>
            </label>
            {brands.map((brand) => (
              <label className="radio-line" key={brand}>
                <input
                  type="radio"
                  name="brand"
                  checked={params.get('brand') === brand}
                  onChange={() => update('brand', brand)}
                />
                {brand}
                <span>{products.filter((p) => p.brand === brand).length}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Silhouette</legend>
            {['Low top', 'High top', 'Runner'].map((style) => (
              <button
                key={style}
                className={`filter-chip ${params.get('style') === style ? 'selected' : ''}`}
                aria-pressed={params.get('style') === style}
                onClick={() => update('style', params.get('style') === style ? '' : style)}
              >
                {style}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>Budget</legend>
            <label className="field-label" htmlFor="budget">
              Maximum demo price
            </label>
            <select
              id="budget"
              value={params.get('max') || ''}
              onChange={(event) => update('max', event.target.value)}
            >
              <option value="">Any price</option>
              <option value="100">Up to $100</option>
              <option value="125">Up to $125</option>
              <option value="150">Up to $150</option>
              <option value="200">Up to $200</option>
            </select>
          </fieldset>
          <fieldset>
            <legend>
              Your size <small>US men’s</small>
            </legend>
            <div className="filter-sizes">
              {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13].map((size) => (
                <button
                  key={size}
                  aria-label={`Filter size ${size}`}
                  aria-pressed={params.get('size') === String(size)}
                  className={params.get('size') === String(size) ? 'selected' : ''}
                  onClick={() =>
                    update('size', params.get('size') === String(size) ? '' : String(size))
                  }
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="radio-line sale-filter">
            <input
              type="checkbox"
              checked={params.get('sale') === 'true'}
              onChange={(event) => update('sale', event.target.checked ? 'true' : '')}
            />
            Sale pairs only
          </label>
          <p className="small muted">
            Sample prices and size availability for this portfolio demo.
          </p>
        </aside>
        <div className="shop-results">
          <div className="results-heading">
            <p role="status">
              {filtered.length} {filtered.length === 1 ? 'pair' : 'pairs'} in the rotation
            </p>
            {active.length > 0 && (
              <button className="text-button" onClick={() => setParams({})}>
                Clear filters <X size={13} />
              </button>
            )}
          </div>
          {active.length > 0 && (
            <div className="active-filters">
              {active.map(([key, value]) => (
                <button className="chip" key={key} onClick={() => update(key, '')}>
                  {key === 'max'
                    ? `Under $${value}`
                    : key === 'size'
                      ? `US ${value}`
                      : key === 'sale'
                        ? 'Sale'
                        : value}
                  <X size={12} />
                </button>
              ))}
            </div>
          )}
          {filtered.length ? (
            <div className="product-grid shop-grid">
              {filtered.map((product) => (
                <ProductCard product={product} key={product.id} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={32} />
              <h2>No pairs in this lane.</h2>
              <p>Try a different size, a broader search or a little more room in your budget.</p>
              <button className="button button-dark" onClick={() => setParams({})}>
                Reset filters
              </button>
              <Link to="/shop" onClick={() => setParams({})}>
                Browse the full collection
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
