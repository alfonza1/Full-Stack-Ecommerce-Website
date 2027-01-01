# SNKRS / Build your rotation

A sneaker-store portfolio built around a complete shopping experience and a private, optional AI stylist. **No database, backend, account, API key, or paid service is required.**

![SNKRS storefront with an Air Jordan Chicago feature, product navigation, and the local shopping assistant](docs/screenshots/storefront.jpg)

**React 18 · TypeScript · Vite · Transformers.js · Web Workers · Vitest · Playwright**

[Live demo](https://snkrs-demo.web.app) · [Quick start](#run-it) · [Demo walkthrough](#a-two-minute-reviewer-walkthrough) · [Architecture](#how-the-pieces-fit) · [AI and privacy](#the-assistant-useful-ai-without-a-bill) · [Validation](#validation)

The original React + Spring Boot + AWS project now runs as a static React/TypeScript application. The retired API is no longer called. The original Java backend is retained in `snkrs-backend/` for historical context and is not part of the demo runtime. To run it yourself, set `DB_USERNAME` and `DB_PASSWORD` for a local MariaDB database named `sneakers_db`.

## Run it

Requires Node.js 22.12+ (Node 24 recommended).

```powershell
git clone https://github.com/alfonza1/Full-Stack-Ecommerce-Website.git
cd Full-Stack-Ecommerce-Website
git switch feat/sneaker-showcase
npm ci
npm run dev
```

Open **http://127.0.0.1:5186**. There is no environment file to configure. Run commands from the repository root; `npm start` also starts the storefront.

```powershell
npm run build
npm run preview
```

The production site is written to `snkrs-frontend/dist`. Stop the development server before running preview because both deliberately use port 5186.

## Explore the demo

- **Curated catalog:** 16 real sneaker styles, local white-background retailer photos, source references, and illustrative prices and stock.
- **Product discovery:** search, brand and silhouette filters, available sizes, budgets, sale filtering, and sorting. Filters are encoded in shareable URLs.
- **Product details:** size selection, unavailable states, enlarged photography, materials, a size guide, and related pairs.
- **Your rotation:** persistent favorites, JSON collection exports, and comparison of up to three pairs.
- **Full shopping flow:** size-aware bag lines, quantity limits, `ROTATION10` discounts, delivery thresholds, explicit demo consent, confirmation, order history, and downloadable JSON receipts.
- **Resilient browser state:** versioned, validated local storage; graceful corruption/quota handling; cross-tab synchronization; deliberate reset confirmation.
- **Accessible UI:** native modal focus trapping, Escape dismissal, restored trigger focus, keyboard controls, status announcements, reduced-motion support, and responsive layouts.

All checkout interactions are simulated. No name, address, card, payment, email, or real purchase is collected. Sample orders remain in this browser.

### A two-minute reviewer walkthrough

1. **Find a pair:** open Shop all, set a budget and size, then copy the URL. Reopening it preserves the filters.
2. **Build a shortlist:** save a favorite and compare two or three sneakers. Reload to see browser persistence.
3. **Complete an order:** choose an available size, add it to the bag, apply `ROTATION10`, and complete the simulated checkout. Download the receipt from order history.
4. **Try constrained recommendations:** ask **Ask SNKRS** for “white sneakers under $125, size 9.” Follow up with a different budget. Enable the optional on-device mode to compare semantic matching.
5. **Inspect the boundaries:** request an impossible budget, open a second tab, or disable model downloads. The UI explains no matches, synchronizes saved state, and falls back to local matching.

![The sneaker catalog with brand, price, silhouette, and size filters beside white-background product photography](docs/screenshots/catalog.jpg)

## How the pieces fit

```mermaid
flowchart LR
  Catalog[Bundled JSON + product photos] --> UI[React storefront]
  UI --> Store[Validated shared state]
  Store <--> Storage[Browser localStorage]
  UI --> Rules[Shopping constraints]
  Rules --> Local[Immediate catalog matching]
  Rules --> Worker[Optional embedding Web Worker]
  Worker --> Results[Catalog-grounded recommendations]
  Local --> Results
  Results --> UI
```

The browser handles discovery, shopping state, and demo orders. Optional AI adds semantic ranking to the same catalog; it has no authority to change prices, stock, or checkout totals. A static host serves the build, and model/runtime hosts are contacted only when the visitor enables AI.

## The assistant: useful AI without a bill

Open **Ask SNKRS** and try:

> Everyday sneakers under $125
>
> Make it white, size 9
>
> Any brand, no budget

The default mode uses deterministic catalog matching and works immediately. It remembers budget, size, brand, color, and style preferences during the conversation. Hard budget, brand, color, and size constraints are applied before ranking. Impossible requests produce a no-match response instead of silently relaxing constraints.

Under **Free AI mode & privacy**, choose **Enable on-device AI** to load a quantized `Xenova/all-MiniLM-L6-v2` embedding model through Transformers.js. It computes semantic similarity between the request and product descriptions in a Web Worker using ONNX/WASM. No GPU is required. Model files and runtime total roughly 50-100 MB, depending on caching and runtime selection. The first use needs internet; subsequent loads can reuse the browser cache.

This is **semantic recommendation AI, not a generative LLM**. Responses are assembled from catalog facts, so the assistant does not invent products, prices or stock. It is not an open-ended chatbot or a complete natural-language parser. Local matching remains available if the model is blocked, slow, cancelled, or unsupported. Messages are processed locally; the model hosts receive normal download requests, not conversation text. Conversations clear when the assistant closes.

The model revision is pinned for reproducibility. The live inference test is opt-in so ordinary CI doesn't depend on a model host.

## Engineering decisions worth discussing

| Decision                                 | Why it matters                                                       | Trade-off                                                                                               |
| ---------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Bundled JSON catalog                     | A reviewable, reproducible demo without the retired database         | Catalog updates require a build; this is a curated replacement dataset, not a recovered database backup |
| Hash routing + relative asset URLs       | Refreshable links work on static hosts and repository subpaths       | URLs include `#/`                                                                                       |
| Integer cents                            | Discounts and totals avoid floating-point currency drift             | This demo supports USD only                                                                             |
| One validated store                      | Bag, favorites, comparisons and orders share consistent state        | Browser storage is user-editable, origin-specific and not a secure order ledger                         |
| Cross-tab storage events                 | A second tab sees updates without polling                            | Simultaneous writes use last-write-wins; no distributed transaction guarantee                           |
| Worker-based embeddings                  | Real local inference without UI-thread model work or API spend       | Optional download and device-dependent inference time                                                   |
| Rules before semantic ranking            | AI cannot override an explicit budget or unavailable size            | Unsupported language or negations may require structured filters                                        |
| Lazy route chunks and local fonts/images | Small initial script and no catalog/image host dependency at runtime | First visits to lazy routes still need the static host; this is not an offline PWA                      |

### Source map

```text
snkrs-frontend/
  src/data/catalog.json       Curated catalog and photography provenance
  src/lib/catalog.ts         Filtering, product lookup, sizing, currency
  src/lib/store.ts           Persistence schema and cart/price rules
  src/lib/assistant.ts       Preference extraction and grounded recommendations
  src/state/ShopContext.tsx  Shared state, cross-tab updates, checkout
  src/workers/               Optional on-device semantic inference
  src/components/            Navigation, cards, dialog, assistant
  src/pages/                 Storefront and shopping flows
  src/style.css              Responsive visual system
  tests/                     Desktop/mobile browser and accessibility checks
  public/images/             Bundled retailer product photography
snkrs-backend/                Original Spring Boot implementation (inactive)
```

Change demo pricing, sizes, tags and product copy in `catalog.json`. Prices are **integer cents**. Keep product IDs stable to preserve browser collections. The policy constants in `src/lib/store.ts` control quantity limits, comparison capacity, retained orders, discount rate, shipping charge and free-shipping threshold. Recommendation weights and result count live in `src/lib/assistant.ts`. The optional model and its revision live in `src/workers/stylist.worker.ts`.

## Validation

The automated suite includes **9 domain tests** and **16 desktop/mobile browser checks**, plus an opt-in live-model test for each viewport. Coverage includes integer-cent totals, storage recovery, complete checkout, keyboard/modal behavior, and automated accessibility scans. See the [CI workflow](.github/workflows/ci.yml) and [GitHub Actions results](https://github.com/alfonza1/Full-Stack-Ecommerce-Website/actions/workflows/ci.yml).

```powershell
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite starts the production preview automatically when port 5186 is free. Stop the dev server first if you specifically want to test the build. It covers desktop and mobile checkout, persistence, corrupt/blocked storage, cross-tab updates, search/filter URLs, image loads, no-result screens, comparison limits, assistant constraints, failed model downloads, reset confirmation and automated WCAG A/AA checks.

To verify a real model download and inference:

```powershell
$env:SNKRS_LIVE_AI = '1'
npx playwright test --config snkrs-frontend/playwright.config.ts --grep 'real optional AI' --project desktop
Remove-Item Env:SNKRS_LIVE_AI
```

### Local troubleshooting

| Symptom                            | What to do                                                                                                                             |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Port 5186 is already in use        | Open the existing app first. Stop its dev or preview process before starting another; the port is deliberately fixed.                  |
| Optional AI cannot load            | Keep using immediate catalog matching. Check internet access and whether model-host downloads are blocked, then retry the opt-in mode. |
| Saved items differ between URLs    | Browser storage belongs to an origin. Use the same hostname and port; `localhost` and `127.0.0.1` have separate storage.               |
| Browser storage is blocked or full | The app warns and keeps usable in-memory state. Allow storage if you want it to survive a refresh.                                     |

## Static hosting

### Firebase Hosting

The Firebase project is **SNKRS Demo** (project ID **`snkrs-ajdev`**), owned by **`alfonzadev@gmail.com`**. Its Hosting site is **`snkrs-demo`**. The public site is [snkrs-demo.web.app](https://snkrs-demo.web.app). Only the frontend build is uploaded; the repository, Java backend, tests, and source files are not published by Hosting.

From the repository root, with Firebase CLI installed and signed into an account that has project access:

```powershell
npm ci
npm run typecheck
npm test
firebase deploy --only hosting --project snkrs-ajdev --account alfonzadev@gmail.com
```

The Hosting predeploy hook builds fresh output automatically. `firebase.json` pins the site, serves `snkrs-frontend/dist`, revalidates the entry HTML, and caches content-hashed assets for one year. Catalog photos use a one-day cache. Hash routes need no rewrite, and missing files return real 404 responses.

This is classic **Firebase Hosting**, with no App Hosting, Cloud Functions, database, Firebase client SDK, or linked billing account needed. The project uses the Spark plan. Its [no-cost Hosting quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing) apply; exceeding the transfer allowance can temporarily disable the site instead of generating an automatic paid overage. Optional model downloads come from their public model/runtime hosts.

Run the existing browser checks against a deployment:

```powershell
$env:SNKRS_BASE_URL = 'https://snkrs-demo.web.app'
npx playwright test --config snkrs-frontend/playwright.config.ts --workers=1
Remove-Item Env:SNKRS_BASE_URL
```

These tests only change their isolated browser's demo data. A single worker keeps live-site traffic and simultaneous model downloads modest. Set `SNKRS_LIVE_AI=1` as documented above to include the model-download checks. For a rollback, use the Hosting release history in the [Firebase console](https://console.firebase.google.com/project/snkrs-ajdev/hosting).

### Other static hosts

Build with `npm ci` and `npm run build`, then publish **`snkrs-frontend/dist`** to a static host. Serve over HTTPS. No application server, database provisioning, secrets, or history-rewrite rule is required. GitHub Pages can host this repository as a project site because assets use relative paths and routes use hashes.

After this branch is merged into the default branch and Pages is configured to use GitHub Actions, the included manual Pages workflow builds and publishes only when explicitly dispatched. The CI workflow only validates changes; a feature-branch push does not deploy the store. The old AWS demo URL is retired and is not used by this version.

## Resume / interview talking points

- Modernized a React/Spring Boot ecommerce prototype into a self-contained TypeScript showcase, replacing a retired cloud dependency with a typed JSON catalog and validated browser persistence.
- Implemented private, worker-based semantic product recommendations with Transformers.js, explicit shopping constraints, catalog-grounded explanations, and deterministic fallback behavior.
- Built and tested an end-to-end commerce flow with size-aware cart state, integer-cent totals, simulated checkout, cross-tab synchronization, and downloadable order receipts.
- Added production-build browser tests at desktop/mobile sizes and automated accessibility checks, covering persistence failures and AI download failures as well as successful shopping flows.

These describe what the code implements; they do not imply production customers, revenue, measured conversion uplift, or enterprise-scale performance.

## Credits

Product photography is from sneaker retail/reference listings; every catalog record includes `imageSource` and `sourceUrl`. See [image credits](docs/image-credits.md). Product photos and brand names remain the property of their respective owners. This independent noncommercial portfolio demo is not affiliated with Nike, StockX, or other featured brands. The source references do not grant a commercial image license.

Fonts: DM Sans and Barlow Condensed (SIL Open Font License), bundled via Fontsource. Icons: Lucide (ISC). Optional model: [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2), Apache-2.0. Inference: [Transformers.js](https://huggingface.co/docs/transformers.js/), Apache-2.0.
