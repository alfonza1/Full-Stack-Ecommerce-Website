import { ArrowRight, ArrowUpRight, Bookmark, GitCompareArrows, Sparkles } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { products } from '../lib/catalog';
import { ProductCard, ProductImage } from '../components/ProductCard';

export function Home() {
  const { openAssistant } = useOutletContext<{ openAssistant: () => void }>();
  return (
    <>
      <section className="hero page-width">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="orange-dot" /> THE ROTATION STARTS HERE
          </span>
          <h1>
            GOOD PAIRS.
            <br />
            <span>GREAT</span>
            <br />
            ROTATION.
          </h1>
          <p>
            Court classics. Everyday icons. Future favorites.
            <br className="desktop-break" /> Find the pair that feels like you.
          </p>
          <Link to="/shop" className="button button-dark">
            Shop the collection <ArrowUpRight size={19} />
          </Link>
          <button className="hero-secondary" onClick={openAssistant}>
            <Sparkles size={16} /> A little help finding your pair <ArrowRight size={15} />
          </button>
        </div>
        <Link
          to="/products/jordan-1-chicago"
          className="hero-art"
          aria-label="Explore the Air Jordan 1 Chicago"
        >
          <span className="hero-watermark" aria-hidden="true">
            AIR
          </span>
          <div className="hero-tag">
            <span>IN THE SPOTLIGHT</span>
            <strong>
              THE ONE
              <br />
              THAT STARTED IT.
            </strong>
            <ArrowUpRight />
          </div>
          <ProductImage product={products[0]} eager className="hero-shoe" />
          <div className="hero-caption">
            <div>
              <span className="eyebrow">AIR JORDAN 1 HIGH OG</span>
              <span>Chicago Lost & Found</span>
            </div>
            <span className="round-arrow">
              <ArrowUpRight size={25} />
            </span>
          </div>
        </Link>
      </section>
      <div className="brand-strip">
        <div className="page-width">
          <span>THE NAMES IN YOUR ROTATION</span>
          {['Nike', 'Jordan', 'adidas', 'New Balance', 'ASICS', 'Converse'].map((brand) => (
            <Link key={brand} to={`/shop?brand=${encodeURIComponent(brand)}`}>
              {brand}
            </Link>
          ))}
        </div>
      </div>
      <section className="section page-width">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE SHORTLIST</span>
            <h2>Heavy rotation.</h2>
          </div>
          <Link className="text-link" to="/shop">
            Shop all sneakers <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="product-grid featured-grid">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <section className="edit-grid page-width" aria-label="Shop curated edits">
        <Link to="/shop?style=retro" className="edit-card classics-edit">
          <div>
            <span className="eyebrow">ALWAYS IN STYLE</span>
            <h2>
              Old school.
              <br />
              Still schooling.
            </h2>
            <span className="text-link">
              Shop the classics <ArrowUpRight size={18} />
            </span>
          </div>
          <ProductImage product={products[3]} />
        </Link>
        <Link to="/shop?style=Runner" className="edit-card runner-edit">
          <div>
            <span className="eyebrow">A DIFFERENT PACE</span>
            <h2>
              Made for
              <br />
              the everyday.
            </h2>
            <span className="text-link">
              Explore the runner edit <ArrowUpRight size={18} />
            </span>
          </div>
          <ProductImage product={products[12]} />
        </Link>
      </section>
      <section className="section page-width">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A ROTATION THAT’S YOURS</span>
            <h2>Less scrolling. Better picks.</h2>
          </div>
          <p className="section-note">
            A few thoughtful tools to help
            <br />
            you land on your next favorite.
          </p>
        </div>
        <div className="feature-row">
          <Link to="/saved">
            <Bookmark />
            <h3>Keep a shortlist.</h3>
            <p>Save the pairs you love. Your collection will be here when you come back.</p>
            <span className="text-link">
              Your saved pairs <ArrowRight size={16} />
            </span>
          </Link>
          <Link to="/compare">
            <GitCompareArrows />
            <h3>Settle the debate.</h3>
            <p>Put up to three pairs side by side. Compare the details before you decide.</p>
            <span className="text-link">
              Compare your picks <ArrowRight size={16} />
            </span>
          </Link>
          <button onClick={openAssistant}>
            <Sparkles />
            <h3>Find your kind of pair.</h3>
            <p>A sneaker assistant that starts with your style and stays within your budget.</p>
            <span className="text-link">
              Ask the assistant <ArrowRight size={16} />
            </span>
          </button>
        </div>
      </section>
    </>
  );
}
