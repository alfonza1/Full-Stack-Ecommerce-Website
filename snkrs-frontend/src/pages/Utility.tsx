import { ArrowRight, ArrowUpRight, Code2, Database, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../state/ShopContext';
import { MAX_ORDERS } from '../lib/store';
import { Modal } from '../components/Modal';

export function NotFound() {
  return (
    <div className="page-width empty-state spacious">
      <span className="eyebrow">404 / OUT OF ROTATION</span>
      <h1>This pair got away.</h1>
      <p>That page isn’t in this collection. There are plenty of good pairs still to explore.</p>
      <Link className="button button-dark" to="/shop">
        Back to the collection <ArrowRight size={17} />
      </Link>
    </div>
  );
}

export function About() {
  const { reset } = useShop();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="page-width about-page">
      <div className="page-heading">
        <span className="eyebrow">BUILT BY ALFONZA / A PORTFOLIO PROJECT</span>
        <h1>
          A real experience.
          <br />A concept store.
        </h1>
        <p>
          SNKRS explores the craft behind a good ecommerce experience: finding the right product,
          making confident choices, and getting the small details right.
        </p>
        <a
          className="button button-dark"
          href="https://github.com/alfonza1/Full-Stack-Ecommerce-Website"
          target="_blank"
          rel="noreferrer"
        >
          <Code2 size={18} /> Explore the source <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="about-grid">
        <article>
          <Database />
          <h2>Independent by design.</h2>
          <p>
            A curated JSON catalog replaces the retired cloud database. Product photos, fonts, and
            catalog data ship with the site. The store needs no server, account, API key, or
            database setup.
          </p>
        </article>
        <article>
          <Sparkles />
          <h2>AI with a purpose.</h2>
          <p>
            The assistant pairs explicit budget, size, and brand constraints with optional on-device
            semantic matching. An open embedding model ranks real catalog entries; deterministic
            answers explain the results. It doesn’t invent stock or product facts.
          </p>
        </article>
        <article>
          <ShieldCheck />
          <h2>Your browser. Your collection.</h2>
          <p>
            Your bag, favorites, comparisons, and last {MAX_ORDERS} sample orders stay in local
            browser storage. Tabs synchronize changes. Conversations stay in memory and clear when
            the assistant closes. No analytics or customer data collection.
          </p>
        </article>
        <article>
          <Code2 />
          <h2>Built to be examined.</h2>
          <p>
            React, TypeScript, a worker-based AI engine, accessible shopping controls, URL-driven
            filtering, validated persistence, and automated unit and browser tests. The original
            Spring Boot backend remains in the repository as historical context.
          </p>
        </article>
      </div>
      <section className="about-notes">
        <h2>A few things to know.</h2>
        <p>
          This independent project is not affiliated with Nike, StockX, or the featured brands. All
          prices, discounts and stock states are sample data. No payment is processed and no order
          is fulfilled. Product photography belongs to its respective owners and is used here as
          reference material for a noncommercial portfolio demonstration; source links are included
          in the catalog and each product page.
        </p>
        <p>
          AI mode needs internet for the initial model download. If it can’t load, local catalog
          matching remains available. Browser storage may be cleared by your browser; export your
          saved collection or download order receipts if you want a copy.
        </p>
        <h3>Start fresh</h3>
        <p>Clear this demo’s bag, saved pairs, comparison and sample orders on this browser.</p>
        <button className="button button-outline" onClick={() => setConfirm(true)}>
          Reset demo data
        </button>
      </section>
      {confirm && (
        <Modal title="Reset this demo?" onClose={() => setConfirm(false)}>
          <p>
            This removes your bag, saved pairs, comparisons and demo order history from this
            browser. Download anything you want to keep first.
          </p>
          <div className="modal-actions">
            <button className="button button-outline" onClick={() => setConfirm(false)}>
              Keep my collection
            </button>
            <button
              className="button button-dark"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Reset everything
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
