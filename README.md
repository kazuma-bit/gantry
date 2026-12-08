# Gantry — Refurbished Business Laptops E-Commerce Storefront

A responsive, client-side e-commerce storefront for tested, refurbished enterprise laptops (ThinkPad, Latitude, EliteBook, ZBook, Precision), cooling pads, RAM/NVMe upgrades, and thermal interface materials.

## Purpose & Target Customers

- **Purpose:** Make buying refurbished enterprise hardware transparent and approachable by showing real condition grades, battery health, and customizable upgrade builds before checkout.
- **Target Customers:** BSIT/CS students, software developers, remote workers, and budget-conscious teams who need durable business-class hardware at a lower cost.
- **What Makes It Unique:** Every laptop highlights a **72-hour burn-in stress test**, transparent **Grade A / Grade B** battery-health grading, a **90-day warranty**, an interactive **Laptop Build Configurator** (RAM, NVMe SSD, OS), and a **Thermal Conductivity Guide** with direct add-to-cart actions.

## Scope & Features

### Pages
1. **Home (`index.html`)** — Looping hero video, burn-in quality overview, and dynamic category tiles with live counts and starting prices.
2. **Shop (`shop.html`)** — 21-product catalog with real-time keyword search (names & specs), multi-facet sidebar filters (Category, Price, Availability, Condition, Capacity), price sorting, and URL-hash filter persistence.
3. **Warranty & Grading (`support.html`)** — Condition grading breakdown (Grade A vs. Grade B), 90-day warranty policy, free-shipping threshold, and navigation to the thermal guide.
4. **Thermal Guide (`thermal-guide.html`)** — Pad vs. paste guide and dynamically rendered W/mK conductivity comparison table with live stock tracking and Add-to-Cart buttons.

### Core & Added Functionalities
- **Catalog, Search, Filter & Sort:** Driven dynamically from `data.js` and `app.js`.
- **Interactive Laptop Configurator (Added Feature):** Choose RAM (16GB / 32GB), NVMe SSD (512GB / 1TB), and OS (Linux / Windows) with live price and stock updates.
- **Shopping Cart & Totals:** Persisted in `localStorage` with stock-limit validation, quantity controls, item removal, cross-tab sync, free shipping threshold ($300+), 8% estimated tax, and a responsive Cart modal for both desktop and mobile.
- **Customer Login & Account:** Sign-in and account registration with JS validation, persistent session, demo account (`demo@gantry.store` / `gantry123`), and saved demo order history.
- **Validated Checkout:** Client-side JS validation for customer name, email, shipping address, city, postal code, and payment method (Demo Card, GCash, or Cash on Delivery) with order confirmation receipts.

## Limitations

- **Frontend-only demo:** Accounts, cart items, and demo orders are stored locally in browser `localStorage` without a backend database or server-side authentication.
- **Simulated payments:** Checkout validates form input and records a demo order ID locally without connecting to a live payment gateway.
- **Static inventory:** Product listings and stock numbers are loaded from `data.js` rather than an external inventory API.

## Web Technologies & Tools

- **Markup & Styling:** Semantic HTML5, CSS3 (Grid, Flexbox, Custom Properties, Responsive Media Queries, `prefers-reduced-motion`).
- **Scripting:** Vanilla ES6+ JavaScript (DOM manipulation, Event Delegation, `localStorage`, URL hash state, custom form validation, accessible focus-trapped modals).
- **Fonts:** Google Fonts (`Newsreader`, `Space Grotesk`, `JetBrains Mono`, `Doto`).
- **Tools:** VS Code (editor), Git & GitHub (version control), GitHub Pages (static hosting).

## Media Assets

- `images/hero.mp4` — Looping muted landing hero video.
- `images/hero-poster.jpg` — Static poster frame shown before playback or when reduced motion is enabled.
- `images/products/*.jpg` — Product studio photos referenced in `data.js`.

## Running Locally

Open `index.html` directly in a browser, or run a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
