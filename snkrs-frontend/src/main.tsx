import React, { Component, Suspense, lazy, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import './style.css';
import { ShopProvider } from './state/ShopContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';

const Shop = lazy(() => import('./pages/Shop').then((module) => ({ default: module.Shop })));
const Product = lazy(() =>
  import('./pages/ProductDetail').then((module) => ({ default: module.ProductDetail })),
);
const Bag = lazy(() => import('./pages/Bag').then((module) => ({ default: module.Bag })));
const Orders = lazy(() => import('./pages/Bag').then((module) => ({ default: module.Orders })));
const Saved = lazy(() =>
  import('./pages/Collection').then((module) => ({ default: module.Saved })),
);
const Compare = lazy(() =>
  import('./pages/Collection').then((module) => ({ default: module.Compare })),
);
const About = lazy(() => import('./pages/Utility').then((module) => ({ default: module.About })));
const NotFound = lazy(() =>
  import('./pages/Utility').then((module) => ({ default: module.NotFound })),
);

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="empty-state spacious">
        <h1>Let’s try that again.</h1>
        <p>This view couldn’t load. Your saved collection is still in your browser.</p>
        <button className="button button-dark" onClick={() => window.location.reload()}>
          Reload the store
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <ShopProvider>
          <Suspense
            fallback={
              <div className="loading-state" role="status">
                <span className="wordmark">SNKRS</span>
                <p>Getting the collection ready…</p>
              </div>
            }
          >
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="shop" element={<Shop />} />
                <Route path="products/:id" element={<Product />} />
                <Route path="bag" element={<Bag key="bag" />} />
                <Route path="checkout" element={<Bag key="checkout" checkoutMode />} />
                <Route path="orders" element={<Orders />} />
                <Route path="saved" element={<Saved />} />
                <Route path="compare" element={<Compare />} />
                <Route path="about" element={<About />} />
                {['popular', 'newArrivals', 'men', 'women', 'kids', 'apparel', 'accessories'].map(
                  (path) => (
                    <Route key={path} path={path} element={<Navigate to="/shop" replace />} />
                  ),
                )}
                <Route path="onsale" element={<Navigate to="/shop?sale=true" replace />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </ShopProvider>
      </HashRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
