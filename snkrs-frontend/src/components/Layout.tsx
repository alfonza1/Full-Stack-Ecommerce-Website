import {
  ArrowRight,
  ArrowUpRight,
  GitCompareArrows,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../state/ShopContext';
import { MAX_COMPARISON } from '../lib/store';
import { Modal } from './Modal';
import { Assistant } from './Assistant';

export function Layout() {
  const { state, toast, warning } = useShop();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [assistant, setAssistant] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenu(false);
    setSearch(false);
  }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="announcement">
        <span>GOOD PAIRS. NO GATEKEEPING.</span>
        <Link to="/about">
          A sneaker-store concept <ArrowUpRight size={12} />
        </Link>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="wordmark" aria-label="SNKRS home">
            SNKRS<span>®</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/shop">Shop all</NavLink>
            <Link to="/shop?style=retro">The classics</Link>
            <Link to="/shop?style=Runner">Runner edit</Link>
            <Link to="/shop?sale=true" className="sale-link">
              Sale
            </Link>
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              aria-label="Search sneakers"
              onClick={() => setSearch(true)}
            >
              <Search size={21} />
            </button>
            <Link
              className="icon-button saved-nav"
              to="/saved"
              aria-label={`Saved pairs (${state.saved.length})`}
            >
              <Heart size={21} />
              {state.saved.length > 0 && <span className="count-dot">{state.saved.length}</span>}
            </Link>
            <Link className="bag-link" to="/bag" aria-label={`Shopping bag (${count})`}>
              <ShoppingBag size={21} />
              <span className="bag-label">Bag</span>
              <span className="bag-count">{count}</span>
            </Link>
            <button
              className="icon-button mobile-menu-button"
              aria-label="Toggle menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link to="/shop">Shop all sneakers</Link>
            <Link to="/shop?style=retro" onClick={() => setMenu(false)}>
              The classics
            </Link>
            <Link to="/shop?style=Runner" onClick={() => setMenu(false)}>
              Runner edit
            </Link>
            <Link to="/saved">Saved pairs</Link>
            <Link to="/orders">Demo orders</Link>
            <Link to="/about">About the project</Link>
          </nav>
        )}
      </header>
      {warning && (
        <div className="storage-warning" role="status">
          {warning}
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <Outlet context={{ openAssistant: () => setAssistant(true) }} />
      </main>
      <section className="assistant-banner page-width">
        <div>
          <span className="eyebrow">A LITTLE HELP FOR YOUR NEXT PAIR</span>
          <h2>Great taste. Meet a second opinion.</h2>
          <p>Tell the sneaker assistant your style, size and budget.</p>
        </div>
        <button className="button button-light" onClick={() => setAssistant(true)}>
          <Sparkles size={18} /> Find my pair <ArrowUpRight size={18} />
        </button>
      </section>
      <footer>
        <div className="footer-main page-width">
          <div>
            <Link to="/" className="wordmark footer-logo">
              SNKRS<span>®</span>
            </Link>
            <p>
              For the pairs you wear.
              <br />
              And the ones you can’t stop thinking about.
            </p>
          </div>
          <div className="footer-links">
            <span className="eyebrow">THE ROTATION</span>
            <Link to="/shop">Shop the collection</Link>
            <Link to="/saved">Your saved pairs</Link>
            <Link to="/compare">Compare sneakers</Link>
          </div>
          <div className="footer-links">
            <span className="eyebrow">BEHIND THE BUILD</span>
            <Link to="/about">About this project</Link>
            <Link to="/orders">Demo order history</Link>
            <a
              href="https://github.com/alfonza1/Full-Stack-Ecommerce-Website"
              target="_blank"
              rel="noreferrer"
            >
              Explore the code <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <div className="footer-bottom page-width">
          <span>© {new Date().getFullYear()} SNKRS concept by Alfonza.</span>
          <span>Portfolio demo · Sample prices · No real purchases</span>
          <span>Independent. Not affiliated with Nike.</span>
        </div>
      </footer>
      <button
        className="assistant-fab"
        onClick={() => setAssistant(true)}
        aria-label="Open sneaker assistant"
      >
        <Sparkles size={19} />
        <span>Ask SNKRS</span>
      </button>
      {state.compare.length > 0 && (
        <Link className="compare-tray" to="/compare">
          <GitCompareArrows size={18} />
          <span>
            Compare ({state.compare.length}/{MAX_COMPARISON})
          </span>
          <ArrowRight size={17} />
        </Link>
      )}
      <div className={`toast ${toast ? 'visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
      {search && (
        <Modal title="Find your next pair" onClose={() => setSearch(false)}>
          <form
            className="search-modal-form"
            onSubmit={(event) => {
              event.preventDefault();
              navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
              setSearch(false);
            }}
          >
            <label htmlFor="global-search">Search by sneaker, brand or color</label>
            <div className="search-field">
              <Search size={20} />
              <input
                autoFocus
                id="global-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Jordan, silver, Samba…"
                maxLength={120}
              />
              <button className="icon-button" aria-label="Submit search">
                <ArrowRight />
              </button>
            </div>
          </form>
          <p className="eyebrow">POPULAR DIRECTIONS</p>
          <div className="chip-row">
            {['Jordan', 'New Balance', 'white', 'retro'].map((term) => (
              <Link
                className="chip"
                key={term}
                to={`/shop?q=${encodeURIComponent(term)}`}
                onClick={() => setSearch(false)}
              >
                {term}
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </Modal>
      )}
      {assistant && <Assistant onClose={() => setAssistant(false)} />}
    </>
  );
}
