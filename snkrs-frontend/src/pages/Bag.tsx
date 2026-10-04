import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { money, productById } from '../lib/catalog';
import {
  DISCOUNT_CODE,
  downloadJson,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  totals,
} from '../lib/store';
import { useShop } from '../state/ShopContext';
import { ProductImage } from '../components/ProductCard';

export function Bag({ checkoutMode = false }: { checkoutMode?: boolean }) {
  const { state, quantity, checkout } = useShop();
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('code') === DISCOUNT_CODE ? DISCOUNT_CODE : '');
  const [draftCode, setDraftCode] = useState(code);
  const [codeMessage, setCodeMessage] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const bill = totals(state.cart, code);
  if (!state.cart.length)
    return (
      <div className="page-width empty-state spacious">
        <ShoppingBag size={40} />
        <span className="eyebrow">ROOM FOR A NEW FAVORITE</span>
        <h1>Your bag is taking a breather.</h1>
        <p>Find a pair, choose your size and make it part of the rotation.</p>
        <Link to="/shop" className="button button-dark">
          Explore the collection <ArrowRight size={18} />
        </Link>
      </div>
    );
  return (
    <div className="page-width bag-page">
      <div className="page-heading">
        <Link to={checkoutMode ? '/bag' : '/shop'} className="text-link">
          <ArrowLeft size={15} />
          {checkoutMode ? 'Back to your bag' : 'Keep exploring'}
        </Link>
        <h1>{checkoutMode ? 'One last look.' : 'Your next rotation.'}</h1>
        <p>
          {checkoutMode
            ? 'A complete checkout experience. Entirely a demo.'
            : `${state.cart.reduce((sum, item) => sum + item.quantity, 0)} pairs, picked by you.`}
        </p>
      </div>
      <div className="bag-layout">
        <div>
          {checkoutMode && (
            <div className="demo-notice">
              <span className="eyebrow">YOU’RE IN DEMO MODE</span>
              <h2>No card. No address. No charge.</h2>
              <p>
                Place a sample order to see the confirmation and order history. We don’t collect
                personal information or send anything to a server.
              </p>
              <div className="demo-identity">
                <span>Shopping as</span>
                <strong>Guest collector</strong>
                <span>Delivery</span>
                <strong>Simulated standard delivery</strong>
              </div>
            </div>
          )}
          <div className="bag-items">
            {state.cart.map((item) => {
              const product = productById.get(item.productId)!;
              return (
                <article className="bag-item" key={`${item.productId}:${item.size}`}>
                  <Link to={`/products/${product.id}`}>
                    <ProductImage product={product} />
                  </Link>
                  <div className="bag-item-info">
                    <span className="eyebrow">{product.brand}</span>
                    <Link className="product-name" to={`/products/${product.id}`}>
                      {product.name}
                    </Link>
                    <p>{product.colorway}</p>
                    <span className="small muted">US men’s {item.size}</span>
                    <div className="quantity-row">
                      {!checkoutMode ? (
                        <>
                          <div className="quantity-control">
                            <button
                              aria-label={`Decrease ${product.name} size ${item.size} quantity`}
                              onClick={() => quantity(product.id, item.size, item.quantity - 1)}
                            >
                              <Minus size={13} />
                            </button>
                            <span aria-label="Quantity">{item.quantity}</span>
                            <button
                              aria-label={`Increase ${product.name} size ${item.size} quantity`}
                              disabled={item.quantity >= MAX_QUANTITY}
                              onClick={() => quantity(product.id, item.size, item.quantity + 1)}
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            className="text-button"
                            aria-label={`Remove ${product.name} size ${item.size} from bag`}
                            onClick={() => quantity(product.id, item.size, 0)}
                          >
                            <Trash2 size={15} /> Remove
                          </button>
                        </>
                      ) : (
                        <span className="small">Quantity: {item.quantity}</span>
                      )}
                    </div>
                  </div>
                  <strong>{money(product.price * item.quantity)}</strong>
                </article>
              );
            })}
          </div>
        </div>
        <aside className="order-summary">
          <h2>The breakdown.</h2>
          <div className="shipping-note">
            <Truck size={20} />
            <p>
              {bill.subtotal >= FREE_SHIPPING_THRESHOLD
                ? 'Your demo delivery is on us.'
                : `${money(FREE_SHIPPING_THRESHOLD - bill.subtotal)} away from free demo delivery.`}
            </p>
          </div>
          <div
            className="shipping-progress"
            role="progressbar"
            aria-label="Free demo delivery progress"
            aria-valuenow={Math.min(
              100,
              Math.round((bill.subtotal / FREE_SHIPPING_THRESHOLD) * 100),
            )}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span
              style={{
                width: `${Math.min(100, (bill.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
              }}
            />
          </div>
          <form
            className="promo-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (draftCode.trim().toUpperCase() === DISCOUNT_CODE) {
                setCode(DISCOUNT_CODE);
                setCodeMessage('ROTATION10 applied — 10% off.');
              } else {
                setCode('');
                setCodeMessage('That code isn’t in this demo. Try ROTATION10.');
              }
            }}
          >
            <label htmlFor="promo">
              Have a code? <span>Try ROTATION10</span>
            </label>
            <div>
              <input
                id="promo"
                value={draftCode}
                onChange={(event) => setDraftCode(event.target.value)}
                placeholder="Enter code"
                maxLength={30}
              />
              <button type="submit">Apply</button>
            </div>
            <p role="status" className="small">
              {codeMessage}
            </p>
          </form>
          <dl className="summary-lines">
            <div>
              <dt>Subtotal</dt>
              <dd>{money(bill.subtotal)}</dd>
            </div>
            {bill.discount > 0 && (
              <div className="discount-line">
                <dt>Rotation discount</dt>
                <dd>−{money(bill.discount)}</dd>
              </div>
            )}
            <div>
              <dt>Demo delivery</dt>
              <dd>{bill.shipping ? money(bill.shipping) : 'Free'}</dd>
            </div>
            <div>
              <dt>Taxes</dt>
              <dd>Not charged in demo</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd>{money(bill.total)}</dd>
            </div>
          </dl>
          {checkoutMode ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!accepted || submitting) return;
                setSubmitting(true);
                const id = checkout(code);
                if (id) navigate(`/orders?placed=${id}`);
                else setSubmitting(false);
              }}
            >
              <label className="checkout-consent">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  required
                />
                I understand this is a demo. No purchase or shipment will be made.
              </label>
              <button className="button button-dark full-width" disabled={!accepted || submitting}>
                {submitting ? 'Placing demo order…' : 'Place demo order'}
                <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <Link
              className="button button-dark full-width"
              to={`/checkout${code ? `?code=${code}` : ''}`}
            >
              Try demo checkout <ArrowRight size={18} />
            </Link>
          )}
          <p className="summary-footnote">
            Nothing is charged. Your bag and demo orders are saved only in this browser.
          </p>
        </aside>
      </div>
    </div>
  );
}

export function Orders() {
  const { state } = useShop();
  const [params] = useSearchParams();
  const placed = state.orders.find((order) => order.id === params.get('placed'));
  return (
    <div className="page-width orders-page">
      {placed ? (
        <div className="order-success">
          <span className="success-check">
            <Check size={30} />
          </span>
          <span className="eyebrow">DEMO ORDER COMPLETE</span>
          <h1>
            Excellent taste.
            <br />
            Consider it in rotation.
          </h1>
          <p>Your sample order is saved. No payment was taken and nothing will ship.</p>
          <Link className="button button-dark" to="/shop">
            Keep exploring <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="page-heading">
          <span className="eyebrow">YOUR DEMO HISTORY</span>
          <h1>The rotation, on record.</h1>
          <p>Sample orders from this browser. No account needed.</p>
        </div>
      )}
      {!state.orders.length ? (
        <div className="empty-state">
          <ShoppingBag size={35} />
          <h2>No orders just yet.</h2>
          <p>Try the demo checkout to see a complete order flow.</p>
          <Link to="/shop" className="button button-dark">
            Find your first pair
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {state.orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-heading">
                <div>
                  <span className="eyebrow">{order.id}</span>
                  <p>
                    {new Date(order.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
                  </p>
                </div>
                <span className="chip">Demo complete</span>
                <strong>{money(order.total)}</strong>
              </div>
              {order.items.map((item) => {
                const product = productById.get(item.productId)!;
                return (
                  <Link
                    className="order-product"
                    key={`${item.productId}:${item.size}`}
                    to={`/products/${product.id}`}
                  >
                    <ProductImage product={product} />
                    <div>
                      <strong>{product.name}</strong>
                      <p>
                        {product.colorway} · US {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <ArrowUpRight size={20} />
                  </Link>
                );
              })}
              <div className="order-card-footer">
                <p>
                  Subtotal {money(order.subtotal)} · Discount {money(order.discount)} · Delivery{' '}
                  {money(order.shipping)}
                </p>
                <button
                  className="text-button"
                  onClick={() => downloadJson({ ...order, demo: true }, `${order.id}.json`)}
                >
                  <Download size={15} /> Download receipt
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
