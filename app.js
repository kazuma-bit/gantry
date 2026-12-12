// Gantry Storefront Application Logic
// Handles catalog filtering, laptop configurator, product detail page, cart & totals,
// user accounts, client-side form validation, checkout flow, and modal accessibility.

((OPT, CATS, POLICY, PRODUCTS, TECH_SPECS) => {
  const STORAGE_KEYS = {
    cart: 'gantry-cart',
    users: 'gantry-users',
    session: 'gantry-session',
    orders: 'gantry-orders'
  };

  const DEMO_ACCOUNT = {
    name: 'Demo Student',
    email: 'demo@gantry.store',
    password: 'gantry123'
  };

  const ALL_PRODUCTS = PRODUCTS;

  // --------------------------------------------------------------------------
  // Helpers & SVG Icons
  // --------------------------------------------------------------------------
  const $ = (selector, root = document) => root.querySelector(selector);

  const escapeHtml = value =>
    String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[ch]);

  const formatUsd = amount =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

  const findProduct = id => ALL_PRODUCTS.find(item => item.id === id);

  const makeIcon = pathData =>
    `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="${pathData}"/></svg>`;

  const ICONS = {
    close: makeIcon('M4 4l10 10M14 4L4 14'),
    plus: makeIcon('M9 4v10M4 9h10'),
    minus: makeIcon('M4 9h10')
  };

  const PLACEHOLDER_SVG = {
    laptops: '<rect x="10" y="12" width="44" height="30" rx="2"/><path d="M4 48h56l-4 6H8z"/>',
    cooling: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="4"/><path d="M32 28c0-8 6-12 12-8M36 32c8 0 12 6 8 12M32 36c0 8-6 12-12 8M28 32c-8 0-12-6-8-12"/>',
    upgrades: '<rect x="16" y="16" width="32" height="32" rx="3"/><path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"/>'
  };

  const renderThumb = (product, extraClass = '') => {
    const iconMarkup = PLACEHOLDER_SVG[product.cat] || PLACEHOLDER_SVG.cooling;
    const imgMarkup = product.img
      ? `<img src="${escapeHtml(product.img)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async">`
      : '';
    return `<div class="ph ${extraClass}"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${iconMarkup}</svg>${imgMarkup}</div>`;
  };

  // Attach load/error handlers cleanly without inline HTML event attributes
  function bindThumbImages(root = document) {
    root.querySelectorAll('.ph img, .cimg img').forEach(img => {
      if (img.dataset.bound) return;
      img.dataset.bound = '1';
      const parent = img.parentElement;
      const markLoaded = () => parent && parent.classList.add('loaded');
      const handleError = () => img.remove();
      if (img.complete) {
        if (img.naturalWidth > 0) markLoaded();
        else handleError();
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', handleError, { once: true });
      }
    });
  }

  const formatStorage = gb => (Number(gb) === 1024 ? '1TB' : `${gb}GB`);
  const formatConfig = cfg => `${cfg.ram}GB RAM, ${formatStorage(cfg.ssd)} NVMe, ${cfg.os}`;
  const calcConfigPrice = (product, cfg) =>
    product.price + OPT.ram[cfg.ram] + OPT.ssd[cfg.ssd] + OPT.os[cfg.os];
  const makeCartKey = (product, cfg) =>
    product.id + (cfg ? `|${cfg.ram}|${cfg.ssd}|${cfg.os}` : '');

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function emitChange() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gantry:change'));
    }
  }

  // --------------------------------------------------------------------------
  // Cart State, Stock Limits & Price Totals
  // --------------------------------------------------------------------------
  let cart = [];

  function buildCartLine(key, rawQty) {
    const [id, ram, ssd, os] = String(key).split('|');
    const product = findProduct(id);
    if (!product) return null;

    let cfg = null;
    if (product.laptop) {
      if (!(ram in OPT.ram && ssd in OPT.ssd && os in OPT.os)) return null;
      cfg = { ram: Number(ram), ssd: Number(ssd), os };
    }

    const qty = Math.floor(Number(rawQty));
    if (!(qty >= 1)) return null;

    return {
      key: makeCartKey(product, cfg),
      product,
      qty,
      price: cfg ? calcConfigPrice(product, cfg) : product.price,
      summary: cfg ? formatConfig(cfg) : product.specs.join(', ')
    };
  }

  function clampCartEntries(raw) {
    const remainingByProduct = {};
    const lines = [];

    (Array.isArray(raw) ? raw : []).forEach(entry => {
      const line = entry && buildCartLine(entry.key, entry.qty);
      if (!line || lines.some(item => item.key === line.key)) return;
      const available = remainingByProduct[line.product.id] ?? line.product.stock;
      line.qty = Math.min(line.qty, available);
      if (line.qty < 1) return;
      remainingByProduct[line.product.id] = available - line.qty;
      lines.push(line);
    });

    return lines;
  }

  function loadCart() {
    cart = clampCartEntries(readStorage(STORAGE_KEYS.cart, []));
  }

  function saveCart() {
    writeStorage(
      STORAGE_KEYS.cart,
      cart.map(line => ({ key: line.key, qty: line.qty }))
    );
  }

  const getCartCount = () => cart.reduce((sum, line) => sum + line.qty, 0);

  const getReservedQty = productId =>
    cart.filter(line => line.product.id === productId).reduce((sum, line) => sum + line.qty, 0);

  const getRemainingStock = product => Math.max(0, product.stock - getReservedQty(product.id));

  function calculateTotals(lines = cart) {
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const shipping =
      subtotal === 0 || subtotal >= POLICY.freeShippingMin ? 0 : POLICY.shippingFee;
    const tax = Number((subtotal * POLICY.taxRate).toFixed(2));
    const total = Number((subtotal + shipping + tax).toFixed(2));
    return { subtotal, shipping, tax, total };
  }

  function renderCartIndicators() {
    const count = getCartCount();
    document.querySelectorAll('.cartbtn').forEach(btn => {
      btn.setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);
      const badge = $('.n', btn);
      if (badge) badge.textContent = count;
    });
  }

  function addToCart(product, cfg = null) {
    if (getRemainingStock(product) < 1) {
      showToast(`All available stock for ${product.name} is already in your cart.`);
      return false;
    }

    const key = makeCartKey(product, cfg);
    const existing = cart.find(line => line.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push(buildCartLine(key, 1));
    }

    saveCart();
    renderCartIndicators();
    emitChange();
    showToast(`Added ${product.name} to cart.`, {
      label: 'View cart',
      onClick: openCartModal
    });
    return true;
  }

  function updateCartQty(key, delta) {
    const index = cart.findIndex(line => line.key === key);
    if (index === -1) return;

    const line = cart[index];
    if (delta > 0 && getRemainingStock(line.product) < 1) return;

    line.qty += delta;
    if (line.qty < 1) {
      cart.splice(index, 1);
    }

    saveCart();
    renderCartIndicators();
    emitChange();
  }

  function removeCartItem(key) {
    const index = cart.findIndex(line => line.key === key);
    if (index === -1) return;
    cart.splice(index, 1);
    saveCart();
    renderCartIndicators();
    emitChange();
  }

  // --------------------------------------------------------------------------
  // User Accounts & Demo Order History (localStorage)
  // --------------------------------------------------------------------------
  function getUsers() {
    const saved = readStorage(STORAGE_KEYS.users, []);
    const list = Array.isArray(saved)
      ? saved.filter(u => u && typeof u.email === 'string' && typeof u.password === 'string')
      : [];
    const hasDemo = list.some(u => u.email.toLowerCase() === DEMO_ACCOUNT.email);
    return hasDemo ? list : [DEMO_ACCOUNT, ...list];
  }

  function registerUser({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = { name: name.trim(), email: normalizedEmail, password };
    if (!writeStorage(STORAGE_KEYS.users, [...users, newUser])) {
      return { ok: false, error: 'Browser storage is blocked or full. Enable site storage to create an account.' };
    }
    if (!setSession({ name: newUser.name, email: newUser.email })) {
      return { ok: false, error: 'Browser storage is blocked or full. Enable site storage to sign in.' };
    }
    return { ok: true, user: newUser };
  }

  function authenticateUser(email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = getUsers().find(
      u => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!user) {
      return { ok: false, error: 'Invalid email or password. Try demo@gantry.store / gantry123.' };
    }
    if (!setSession({ name: user.name, email: user.email })) {
      return { ok: false, error: 'Browser storage is blocked or full. Enable site storage to sign in.' };
    }
    return { ok: true, user };
  }

  function getSession() {
    const session = readStorage(STORAGE_KEYS.session, null);
    return session &&
      typeof session.email === 'string' &&
      typeof session.name === 'string' &&
      session.email
      ? session
      : null;
  }

  function setSession(user) {
    let ok = true;
    if (user) {
      ok = writeStorage(STORAGE_KEYS.session, { name: user.name, email: user.email });
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.session);
      } catch {
        ok = false;
      }
    }
    renderAuthIndicators();
    emitChange();
    return ok;
  }

  function getOrders() {
    const raw = readStorage(STORAGE_KEYS.orders, []);
    return Array.isArray(raw) ? raw.filter(o => o && typeof o.email === 'string') : [];
  }

  function recordOrder(order) {
    const orders = [order, ...getOrders()].slice(0, 20);
    return writeStorage(STORAGE_KEYS.orders, orders);
  }

  function renderAuthIndicators() {
    if (typeof document === 'undefined') return;
    const session = getSession();
    document.querySelectorAll('.acctbtn').forEach(btn => {
      if (session) {
        const firstName = session.name.split(/\s+/)[0] || 'Account';
        btn.innerHTML = `<span class="dot" aria-hidden="true"></span>${escapeHtml(firstName)}`;
        btn.setAttribute('aria-label', `Account (${session.name})`);
      } else {
        btn.textContent = 'Sign in';
        btn.setAttribute('aria-label', 'Sign in or create account');
      }
    });
  }

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const normalizeFieldValue = (type, value) => (type === 'password' ? value : value.trim());

  function validateCardExpiry(value, now = new Date()) {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(String(value ?? '').trim());
    if (!match) return 'Use MM/YY format (e.g., 12/28).';
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth() + 1;
    if (year < nowYear || (year === nowYear && month < nowMonth)) {
      return 'Card has expired.';
    }
    return '';
  }

  function getAuthValidationRules(isLogin) {
    return isLogin
      ? {
          email: v => (!EMAIL_REGEX.test(v) ? 'Enter a valid email address.' : ''),
          password: v => (v.length < 6 ? 'Password must be at least 6 characters.' : '')
        }
      : {
          name: v => (v.length < 2 ? 'Enter your full name (at least 2 characters).' : ''),
          email: v => (!EMAIL_REGEX.test(v) ? 'Enter a valid email address.' : ''),
          password: v => {
            if (v.length < 6) return 'Password must be at least 6 characters.';
            if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) {
              return 'Include at least one letter and one number.';
            }
            return '';
          },
          confirm: (v, f) =>
            v !== f.elements.password.value ? 'Passwords do not match.' : ''
        };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calcConfigPrice,
      makeCartKey,
      buildCartLine,
      clampCartEntries,
      calculateTotals,
      getUsers,
      registerUser,
      authenticateUser,
      getSession,
      normalizeFieldValue,
      validateCardExpiry,
      getAuthValidationRules
    };
  }

  if (typeof document === 'undefined') return;

  // --------------------------------------------------------------------------
  // Modal, Toast & Accessible Focus Management
  // --------------------------------------------------------------------------
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div class="scrim" id="scrim"></div>
     <div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mt"></div>
     <div class="toast" id="toast" role="status" aria-live="polite"></div>`
  );

  const scrim = $('#scrim');
  const modal = $('#modal');
  const toast = $('#toast');

  let modalOpener = null;
  let toastTimer = null;
  let refreshOpenModal = null;

  function isModalOpen() {
    return modal.classList.contains('on');
  }

  function setBackgroundInert(isInert) {
    [...document.body.children].forEach(node => {
      if (
        node !== modal &&
        node !== scrim &&
        node !== toast &&
        !/^(SCRIPT|NOSCRIPT)$/.test(node.tagName)
      ) {
        node.inert = isInert;
      }
    });
  }

  function openModal(focusTarget) {
    if (!isModalOpen()) {
      modalOpener = document.activeElement;
    }
    clearTimeout(toastTimer);
    toast.classList.remove('on');
    modal.classList.add('on');
    scrim.classList.add('on');
    setBackgroundInert(true);
    document.documentElement.classList.add('lock');
    if (focusTarget) focusTarget.focus();
  }

  function closeModal() {
    const wasOpen = isModalOpen();
    modal.classList.remove('on');
    scrim.classList.remove('on');
    setBackgroundInert(false);
    document.documentElement.classList.remove('lock');
    if (wasOpen && modalOpener && document.contains(modalOpener)) {
      modalOpener.focus();
    }
    modalOpener = null;
    refreshOpenModal = null;
  }

  function showToast(message, action = null) {
    clearTimeout(toastTimer);
    toast.innerHTML = `<span>${escapeHtml(message)}</span>${
      action ? `<button type="button" class="toast-act" id="toast-act">${escapeHtml(action.label)}</button>` : ''
    }`;
    if (action) {
      $('#toast-act', toast).onclick = () => {
        toast.classList.remove('on');
        action.onClick();
      };
    }
    toast.classList.add('on');
    toastTimer = setTimeout(() => toast.classList.remove('on'), 3600);
  }

  scrim.onclick = closeModal;

  document.addEventListener('keydown', event => {
    if (!isModalOpen()) return;
    if (event.key === 'Escape') {
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = [
      ...modal.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'
      )
    ];
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === modal.querySelector('[tabindex="-1"]'))
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // --------------------------------------------------------------------------
  // Form Validation Helpers
  // --------------------------------------------------------------------------
  function setFieldError(form, fieldName, message) {
    const input = form.elements[fieldName];
    const errorEl = form.querySelector(`[data-err="${fieldName}"]`);
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (errorEl) errorEl.textContent = message || '';
  }

  function clearFieldErrors(form) {
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('[data-err]').forEach(el => {
      el.textContent = '';
    });
    const alertBox = form.querySelector('.form-alert');
    if (alertBox) alertBox.hidden = true;
  }

  function bindLiveErrorClear(form) {
    const handleInput = event => {
      const target = event.target;
      if (target && target.name) {
        setFieldError(form, target.name, '');
      }
      const alertBox = form.querySelector('.form-alert');
      if (alertBox) alertBox.hidden = true;
    };
    form.addEventListener('input', handleInput);
    form.addEventListener('change', handleInput);
  }

  function runValidationRules(form, rules) {
    clearFieldErrors(form);
    let firstInvalid = null;

    for (const [fieldName, check] of Object.entries(rules)) {
      const input = form.elements[fieldName];
      if (!input || input.disabled) continue;
      const errorMessage = check(normalizeFieldValue(input.type, input.value), form);
      if (errorMessage) {
        setFieldError(form, fieldName, errorMessage);
        if (!firstInvalid) firstInvalid = input;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  // --------------------------------------------------------------------------
  // Laptop Configurator Modal
  // --------------------------------------------------------------------------
  function openProductAction(productId) {
    const product = findProduct(productId);
    if (!product) return;

    if (!product.laptop) {
      addToCart(product, null);
      return;
    }

    const selection = { ram: 16, ssd: 512, os: 'Linux' };

    const buildOptionGroup = (key, legend, formatLabel) => `
      <fieldset class="opt">
        <legend>${legend}</legend>
        <div class="seg">
          ${Object.keys(OPT[key])
            .map(val => {
              const delta = OPT[key][val];
              const checked = String(selection[key]) === val ? 'checked' : '';
              return `<label><input type="radio" name="${key}" value="${val}" ${checked}>${formatLabel(val)}${delta ? ` (+$${delta})` : ''}</label>`;
            })
            .join('')}
        </div>
      </fieldset>`;

    modal.innerHTML = `
      <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
      ${renderThumb(product, 'lg')}
      <p class="kicker">${escapeHtml(CATS[product.cat])}</p>
      <h2 id="mt" tabindex="-1">${escapeHtml(product.name)}</h2>
      <p class="mono cat">${escapeHtml(product.specs.join(' / '))}</p>
      ${buildOptionGroup('ram', 'Memory', v => `${v}GB DDR4`)}
      ${buildOptionGroup('ssd', 'Storage', v => `${formatStorage(v)} NVMe`)}
      ${buildOptionGroup('os', 'Pre-installed OS', v => v)}
      <div class="sum" id="cfg-summary"></div>
      <div class="total">
        <span class="price" id="cfg-price"></span>
        <button class="btn" type="button" id="cfg-add">Add to cart</button>
      </div>`;

    bindThumbImages(modal);

    const updateSummary = () => {
      const remaining = getRemainingStock(product);
      const inCart = getReservedQty(product.id);
      $('#cfg-summary', modal).innerHTML = `
        <p>Base unit: ${escapeHtml(product.specs.slice(0, 2).join(', '))}</p>
        <p>Your build: ${escapeHtml(formatConfig(selection))}</p>
        <p>Included: ${POLICY.warrantyDays}-day warranty, ${POLICY.burnInHours}-hour burn-in</p>
        <p>Availability: ${product.stock} in stock${inCart ? `, ${inCart} in your cart` : ''}</p>`;
      $('#cfg-price', modal).textContent = formatUsd(calcConfigPrice(product, selection));
      const addBtn = $('#cfg-add', modal);
      addBtn.disabled = remaining < 1;
      addBtn.textContent = remaining < 1 ? 'All units in your cart' : 'Add to cart';
    };

    modal.onchange = event => {
      const { name, value } = event.target;
      if (name in selection) {
        selection[name] = name === 'os' ? value : Number(value);
        updateSummary();
      }
    };

    $('#mx', modal).onclick = closeModal;
    $('#cfg-add', modal).onclick = () => {
      if (addToCart(product, { ...selection })) {
        closeModal();
      }
    };

    refreshOpenModal = updateSummary;
    updateSummary();
    openModal($('#mt', modal));
  }

  const renderTotalsList = (totals, taxLabel, totalLabel) => `
    <div class="totals-list">
      <div class="total-row"><span>Subtotal</span><span>${formatUsd(totals.subtotal)}</span></div>
      <div class="total-row"><span>Shipping</span><span>${totals.shipping === 0 ? 'Free' : formatUsd(totals.shipping)}</span></div>
      <div class="total-row"><span>${taxLabel} (${Math.round(POLICY.taxRate * 100)}%)</span><span>${formatUsd(totals.tax)}</span></div>
      <div class="total-row grand"><span>${totalLabel}</span><span>${formatUsd(totals.total)}</span></div>
    </div>`;

  // --------------------------------------------------------------------------
  // Responsive Cart Modal (Works on Both Desktop and Mobile)
  // --------------------------------------------------------------------------
  function renderCartModalContent() {
    if (!cart.length) {
      modal.innerHTML = `
        <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
        <p class="kicker">Shopping cart</p>
        <h2 id="mt" tabindex="-1">Your cart is empty</h2>
        <p class="cat">Add a refurbished laptop, cooling pad, or RAM/NVMe upgrade to get started.</p>
        <div class="total end">
          <a class="btn" href="shop.html">Browse catalog</a>
        </div>`;
      $('#mx', modal).onclick = closeModal;
      return;
    }

    const totals = calculateTotals();
    const toFreeShipping = Math.max(0, POLICY.freeShippingMin - totals.subtotal);

    modal.innerHTML = `
      <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
      <p class="kicker">Shopping cart (${getCartCount()} ${getCartCount() === 1 ? 'item' : 'items'})</p>
      <h2 id="mt" tabindex="-1">Review your cart</h2>
      <div class="sum">
        ${cart
          .map(
            line => `
          <div class="crow">
            <span class="cname">
              ${escapeHtml(line.product.name)}
              <span class="csub">${escapeHtml(line.summary)}</span>
            </span>
            <div class="cqty">
              <button type="button" data-cd="-1" data-ck="${escapeHtml(line.key)}" aria-label="Decrease quantity of ${escapeHtml(line.product.name)}">${ICONS.minus}</button>
              <span>${line.qty}</span>
              <button type="button" data-cd="1" data-ck="${escapeHtml(line.key)}" ${getRemainingStock(line.product) < 1 ? 'disabled' : ''} aria-label="Increase quantity of ${escapeHtml(line.product.name)}">${ICONS.plus}</button>
            </div>
            <b>${formatUsd(line.price * line.qty)}</b>
            <button type="button" class="rm" data-remove="${escapeHtml(line.key)}" aria-label="Remove ${escapeHtml(line.product.name)}">Remove</button>
          </div>`
          )
          .join('')}
        ${renderTotalsList(totals, 'Estimated tax', 'Estimated total')}
      </div>
      <p class="cat">${
        toFreeShipping === 0
          ? 'Your order qualifies for free shipping.'
          : `Add ${formatUsd(toFreeShipping)} more for free shipping (orders $${POLICY.freeShippingMin}+).`
      }</p>
      <div class="total">
        <button class="btn ghost" type="button" id="keep-shopping">Continue shopping</button>
        <button class="btn" type="button" id="go-checkout">Proceed to checkout</button>
      </div>`;

    $('#mx', modal).onclick = closeModal;
    $('#keep-shopping', modal).onclick = closeModal;
    $('#go-checkout', modal).onclick = openCheckoutModal;

    $('.sum', modal).onclick = event => {
      const qtyBtn = event.target.closest('[data-cd]');
      if (qtyBtn) {
        const key = qtyBtn.dataset.ck;
        const delta = Number(qtyBtn.dataset.cd);
        updateCartQty(key, delta);
        renderCartModalContent();
        const nextBtn = modal.querySelector(`[data-cd="${delta}"][data-ck="${CSS.escape(key)}"]`);
        (nextBtn && !nextBtn.disabled ? nextBtn : $('#mt', modal))?.focus();
        return;
      }

      const removeBtn = event.target.closest('[data-remove]');
      if (removeBtn) {
        removeCartItem(removeBtn.dataset.remove);
        renderCartModalContent();
        $('#mt', modal)?.focus();
      }
    };
  }

  function openCartModal() {
    modal.onchange = null;
    refreshOpenModal = renderCartModalContent;
    renderCartModalContent();
    openModal($('#mt', modal));
  }

  // --------------------------------------------------------------------------
  // Checkout Modal with Full JS Form Validation & Live Totals
  // --------------------------------------------------------------------------
  function openCheckoutModal() {
    if (!cart.length) {
      openCartModal();
      return;
    }

    const session = getSession();
    modal.onchange = null;

    modal.innerHTML = `
      <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
      <p class="kicker">Demo checkout</p>
      <h2 id="mt" tabindex="-1">Shipping &amp; payment</h2>

      <div class="sum" id="co-summary"></div>

      <form class="form" id="checkout-form" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="co-name">Full name</label>
            <input id="co-name" name="fullName" type="text" autocomplete="name" value="${escapeHtml(session ? session.name : '')}" placeholder="Juan Dela Cruz">
            <p class="field-err" data-err="fullName"></p>
          </div>
          <div class="field">
            <label for="co-email">Email address</label>
            <input id="co-email" name="email" type="email" autocomplete="email" value="${escapeHtml(session ? session.email : '')}" placeholder="you@example.com">
            <p class="field-err" data-err="email"></p>
          </div>
        </div>

        <div class="field">
          <label for="co-address">Street address</label>
          <input id="co-address" name="address" type="text" autocomplete="street-address" placeholder="123 Rizal St., Lamacan">
          <p class="field-err" data-err="address"></p>
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="co-city">City / Municipality</label>
            <input id="co-city" name="city" type="text" autocomplete="address-level2" placeholder="Argao, Cebu">
            <p class="field-err" data-err="city"></p>
          </div>
          <div class="field">
            <label for="co-postal">ZIP / Postal code</label>
            <input id="co-postal" name="postal" type="text" autocomplete="postal-code" placeholder="6021">
            <p class="field-err" data-err="postal"></p>
          </div>
        </div>

        <div class="field">
          <label for="co-payment">Payment method (demo only)</label>
          <select id="co-payment" name="payment">
            <option value="card">Credit / Debit Card (Demo)</option>
            <option value="gcash">GCash E-Wallet (Demo)</option>
            <option value="cod">Cash on Delivery</option>
          </select>
          <p class="field-err" data-err="payment"></p>
        </div>

        <div class="form-grid" id="pay-card-fields">
          <div class="field">
            <label for="co-card">Demo card number (16 digits)</label>
            <input id="co-card" name="cardNumber" type="text" inputmode="numeric" placeholder="4242 4242 4242 4242">
            <p class="field-err" data-err="cardNumber"></p>
          </div>
          <div class="field">
            <label for="co-exp">Expiry (MM/YY)</label>
            <input id="co-exp" name="cardExpiry" type="text" inputmode="numeric" placeholder="12/28">
            <p class="field-err" data-err="cardExpiry"></p>
          </div>
        </div>

        <div class="field" id="pay-gcash-field" hidden>
          <label for="co-gcash">GCash mobile number</label>
          <input id="co-gcash" name="gcashPhone" type="tel" inputmode="numeric" placeholder="09171234567" disabled>
          <p class="field-err" data-err="gcashPhone"></p>
        </div>

        <p class="form-hint">This is a student demo store. No real payment is charged or transmitted.</p>

        <div class="total">
          <button class="btn ghost" type="button" id="back-cart">Back to cart</button>
          <button class="btn" type="submit" id="co-submit">Place demo order</button>
        </div>
      </form>`;

    const form = $('#checkout-form', modal);
    const paymentSelect = $('#co-payment', modal);
    const cardFields = $('#pay-card-fields', modal);
    const gcashField = $('#pay-gcash-field', modal);

    const renderCheckoutSummary = () => {
      if (!cart.length) {
        openCartModal();
        return;
      }
      const liveTotals = calculateTotals();
      $('#co-summary', modal).innerHTML = `
        ${cart
          .map(
            line => `
          <div class="crow">
            <span class="cname">
              ${escapeHtml(line.product.name)} &times; ${line.qty}
              <span class="csub">${escapeHtml(line.summary)}</span>
            </span>
            <b>${formatUsd(line.price * line.qty)}</b>
          </div>`
          )
          .join('')}
        ${renderTotalsList(liveTotals, 'Tax', 'Total due')}`;
      $('#co-submit', modal).textContent = `Place demo order (${formatUsd(liveTotals.total)})`;
    };

    renderCheckoutSummary();
    refreshOpenModal = renderCheckoutSummary;

    const syncPaymentFields = () => {
      const method = paymentSelect.value;
      const isCard = method === 'card';
      const isGcash = method === 'gcash';

      cardFields.hidden = !isCard;
      form.elements.cardNumber.disabled = !isCard;
      form.elements.cardExpiry.disabled = !isCard;

      gcashField.hidden = !isGcash;
      form.elements.gcashPhone.disabled = !isGcash;
    };

    paymentSelect.addEventListener('change', syncPaymentFields);
    syncPaymentFields();
    bindLiveErrorClear(form);

    $('#mx', modal).onclick = closeModal;
    $('#back-cart', modal).onclick = openCartModal;

    form.onsubmit = event => {
      event.preventDefault();

      if (!cart.length) {
        openCartModal();
        return;
      }

      const valid = runValidationRules(form, {
        fullName: value => (value.length < 2 ? 'Enter your full name (at least 2 characters).' : ''),
        email: value => (!EMAIL_REGEX.test(value) ? 'Enter a valid email address.' : ''),
        address: value => (value.length < 8 ? 'Enter a complete street address.' : ''),
        city: value => (value.length < 2 ? 'Enter your city or municipality.' : ''),
        postal: value => (!/^[0-9A-Za-z -]{4,10}$/.test(value) ? 'Enter a valid 4–10 character postal code.' : ''),
        cardNumber: value => {
          const digits = value.replace(/\s|-/g, '');
          return !/^\d{16}$/.test(digits) ? 'Enter a 16-digit demo card number.' : '';
        },
        cardExpiry: value => validateCardExpiry(value),
        gcashPhone: value => {
          const digits = value.replace(/\s|-/g, '');
          return !/^09\d{9}$/.test(digits) ? 'Enter an 11-digit mobile number starting with 09.' : '';
        }
      });

      if (!valid) return;

      const liveTotals = calculateTotals();
      const orderId = `GNT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const order = {
        id: orderId,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        customerName: form.elements.fullName.value.trim(),
        email: form.elements.email.value.trim().toLowerCase(),
        address: `${form.elements.address.value.trim()}, ${form.elements.city.value.trim()} ${form.elements.postal.value.trim()}`,
        payment: form.elements.payment.value,
        itemCount: getCartCount(),
        totals: liveTotals
      };

      const orderSaved = recordOrder(order);
      cart = [];
      saveCart();
      renderCartIndicators();
      emitChange();
      refreshOpenModal = null;

      modal.innerHTML = `
        <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
        <p class="kicker">Order confirmed</p>
        <h2 id="mt" tabindex="-1">Thank you, ${escapeHtml(order.customerName)}</h2>
        <div class="sum">
          <p>Order ID: <strong>${escapeHtml(order.id)}</strong></p>
          <p>Receipt email: ${escapeHtml(order.email)}</p>
          <p>Shipping to: ${escapeHtml(order.address)}</p>
          <p>Items: ${order.itemCount} &mdash; Total: <strong>${formatUsd(order.totals.total)}</strong></p>
        </div>
        <p class="cat">${
          orderSaved
            ? 'Your cart has been cleared and this demo order is saved locally in your browser.'
            : 'Your cart has been cleared, though browser storage blocked saving this demo order locally.'
        }</p>
        <div class="total end">
          <button class="btn" type="button" id="done">Done</button>
        </div>`;

      $('#mx', modal).onclick = closeModal;
      $('#done', modal).onclick = closeModal;
      $('#mt', modal).focus();
    };

    openModal($('#mt', modal));
  }

  // --------------------------------------------------------------------------
  // Login, Registration & Account Modal
  // --------------------------------------------------------------------------
  function openAccountModal(initialTab = 'login') {
    modal.onchange = null;
    refreshOpenModal = null;
    const session = getSession();

    if (session) {
      const userOrders = getOrders().filter(o => o.email === session.email.toLowerCase());
      modal.innerHTML = `
        <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
        <p class="kicker">Signed in</p>
        <h2 id="mt" tabindex="-1">${escapeHtml(session.name)}</h2>
        <p class="mono cat">${escapeHtml(session.email)}</p>

        <div class="sum">
          <p><strong>Recent demo orders (${userOrders.length})</strong></p>
          ${
            userOrders.length
              ? `<div class="order-list">${userOrders
                  .slice(0, 5)
                  .map(
                    order => `
                  <div class="order-card">
                    <div class="order-head">
                      <strong>${escapeHtml(order.id)}</strong>
                      <span>${escapeHtml(order.date)}</span>
                    </div>
                    <div>${order.itemCount} ${order.itemCount === 1 ? 'item' : 'items'} &mdash; <strong>${formatUsd(order.totals.total)}</strong></div>
                  </div>`
                  )
                  .join('')}</div>`
              : '<p class="cat">No orders placed under this account yet.</p>'
          }
        </div>

        <div class="total">
          <button class="btn ghost" type="button" id="acct-cart">Open cart (${getCartCount()})</button>
          <button class="btn" type="button" id="acct-logout">Sign out</button>
        </div>`;

      $('#mx', modal).onclick = closeModal;
      $('#acct-cart', modal).onclick = openCartModal;
      $('#acct-logout', modal).onclick = () => {
        setSession(null);
        closeModal();
        showToast('You have been signed out.');
      };
      openModal($('#mt', modal));
      return;
    }

    const renderAuthTab = tab => {
      const isLogin = tab === 'login';
      modal.innerHTML = `
        <button class="x" type="button" aria-label="Close" id="mx">${ICONS.close}</button>
        <p class="kicker">Customer account</p>
        <h2 id="mt" tabindex="-1">${isLogin ? 'Sign in to Gantry' : 'Create your account'}</h2>

        <div class="auth-tabs" role="tablist" aria-label="Account options">
          <button type="button" class="auth-tab" role="tab" data-tab="login" aria-selected="${isLogin}">Sign in</button>
          <button type="button" class="auth-tab" role="tab" data-tab="register" aria-selected="${!isLogin}">Create account</button>
        </div>

        <form class="form" id="auth-form" novalidate>
          <div class="form-alert" role="alert" hidden></div>

          ${
            isLogin
              ? ''
              : `<div class="field">
                   <label for="auth-name">Full name</label>
                   <input id="auth-name" name="name" type="text" autocomplete="name" placeholder="Juan Dela Cruz">
                   <p class="field-err" data-err="name"></p>
                 </div>`
          }

          <div class="field">
            <label for="auth-email">Email address</label>
            <input id="auth-email" name="email" type="email" autocomplete="email" placeholder="demo@gantry.store">
            <p class="field-err" data-err="email"></p>
          </div>

          <div class="field">
            <label for="auth-pass">Password</label>
            <input id="auth-pass" name="password" type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" placeholder="Minimum 6 characters">
            <p class="field-err" data-err="password"></p>
          </div>

          ${
            isLogin
              ? `<p class="form-hint">Demo account: <strong>${DEMO_ACCOUNT.email}</strong> / <strong>${DEMO_ACCOUNT.password}</strong></p>`
              : `<div class="field">
                   <label for="auth-confirm">Confirm password</label>
                   <input id="auth-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Re-enter password">
                   <p class="field-err" data-err="confirm"></p>
                 </div>
                 <p class="form-hint">Demo only: saved locally in this browser. Do not use a real password.</p>`
          }

          <div class="total end">
            <button class="btn" type="submit">${isLogin ? 'Sign in' : 'Create account'}</button>
          </div>
        </form>`;

      $('#mx', modal).onclick = closeModal;

      modal.querySelectorAll('[data-tab]').forEach(btn => {
        btn.onclick = () => {
          renderAuthTab(btn.dataset.tab);
          $('#mt', modal).focus();
        };
      });

      const form = $('#auth-form', modal);
      const alertBox = $('.form-alert', form);
      bindLiveErrorClear(form);

      form.onsubmit = event => {
        event.preventDefault();

        const rules = getAuthValidationRules(isLogin);

        if (!runValidationRules(form, rules)) return;

        const result = isLogin
          ? authenticateUser(form.elements.email.value, form.elements.password.value)
          : registerUser({
              name: form.elements.name.value,
              email: form.elements.email.value,
              password: form.elements.password.value
            });

        if (!result.ok) {
          alertBox.textContent = result.error;
          alertBox.hidden = false;
          return;
        }

        closeModal();
        showToast(
          isLogin
            ? `Welcome back, ${result.user.name}.`
            : `Account created. Signed in as ${result.user.name}.`
        );
      };
    };

    renderAuthTab(initialTab);
    openModal($('#mt', modal));
  }

  // --------------------------------------------------------------------------
  // Shop Page: Multi-Facet Filters, Search, Sort & Grid
  // --------------------------------------------------------------------------
  function initShopPage() {
    const grid = $('#grid');
    if (!grid) return;

    const searchInput = $('#q');
    const sortSelect = $('#sort');
    const filterAside = $('#filters');
    const filterToggleBtn = $('#fbtn');
    const shopGrid = $('#sg');

    const PRICE_BANDS = {
      u100: 'Under $100',
      u250: '$100 to $249',
      u350: '$250 to $349',
      o350: '$350 and over'
    };

    const STOCK_BANDS = {
      ok: '6 or more in stock',
      low: 'Low stock, under 6'
    };

    const toSingle = value => (value ? [value] : []);
    const parseSizeGb = str => parseInt(str, 10) * (str.endsWith('TB') ? 1024 : 1);
    const getUpgradeCapacity = product =>
      product.cat === 'upgrades'
        ? product.specs.find(spec => /^\d+(GB|TB)$/.test(spec))
        : undefined;

    const FACETS = [
      {
        key: 'cat',
        title: 'Category',
        defaultOpen: true,
        order: Object.keys(CATS),
        label: val => CATS[val],
        values: p => [p.cat]
      },
      {
        key: 'price',
        title: 'Price',
        order: Object.keys(PRICE_BANDS),
        label: val => PRICE_BANDS[val],
        values: p => [
          p.price < 100 ? 'u100' : p.price < 250 ? 'u250' : p.price < 350 ? 'u350' : 'o350'
        ]
      },
      {
        key: 'stock',
        title: 'Availability',
        order: Object.keys(STOCK_BANDS),
        label: val => STOCK_BANDS[val],
        values: p => [p.stock < 6 ? 'low' : 'ok']
      },
      {
        key: 'grade',
        title: 'Condition',
        order: ['Grade A', 'Grade B'],
        label: val => val,
        values: p => toSingle(p.specs.find(spec => /^Grade [AB]$/.test(spec)))
      },
      {
        key: 'cap',
        title: 'Capacity',
        order: [...new Set(PRODUCTS.map(getUpgradeCapacity).filter(Boolean))].sort(
          (a, b) => parseSizeGb(a) - parseSizeGb(b)
        ),
        label: val => val,
        values: p => toSingle(getUpgradeCapacity(p))
      }
    ];

    const selected = Object.fromEntries(FACETS.map(facet => [facet.key, new Set()]));

    function readStateFromHash() {
      const params = new URLSearchParams(location.hash.slice(1));
      FACETS.forEach(facet => {
        selected[facet.key].clear();
        (params.get(facet.key) || '').split(',').forEach(val => {
          if (facet.order.includes(val)) selected[facet.key].add(val);
        });
      });
      searchInput.value = params.get('q') || '';
      const sortParam = params.get('sort');
      sortSelect.value = ['1', '-1'].includes(sortParam) ? sortParam : '';
    }

    function renderFilterSidebar() {
      filterAside.innerHTML =
        `<div class="fin">` +
        FACETS.map(
          facet => `
          <details class="fs" data-k="${facet.key}"${facet.defaultOpen || selected[facet.key].size ? ' open' : ''}>
            <summary>${facet.title}</summary>
            <div class="opts">
              ${facet.order
                .map(
                  val => `
                <label class="fo">
                  <input type="checkbox" data-k="${facet.key}" value="${val}"${selected[facet.key].has(val) ? ' checked' : ''}>
                  <span>${facet.label(val)}</span>
                </label>`
                )
                .join('')}
            </div>
          </details>`
        ).join('') +
        `<button class="rm" type="button" id="fclear" hidden>Clear all</button></div>`;

      $('#fclear', filterAside).onclick = () => {
        FACETS.forEach(facet => selected[facet.key].clear());
        filterAside.querySelectorAll('input[data-k]').forEach(input => {
          input.checked = false;
        });
        drawCatalog(true);
        filterAside.querySelector('summary')?.focus();
      };
    }

    function matchesFilters(product, skipFacetKey = null) {
      const query = searchInput.value.trim().toLowerCase();
      if (query) {
        const haystack = `${product.name} ${product.specs.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return FACETS.every(facet => {
        if (facet.key === skipFacetKey || !selected[facet.key].size) return true;
        return facet.values(product).some(val => selected[facet.key].has(val));
      });
    }

    function syncUrlHash() {
      const params = new URLSearchParams();
      FACETS.forEach(facet => {
        if (selected[facet.key].size) {
          params.set(facet.key, [...selected[facet.key]].join(','));
        }
      });
      if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
      if (sortSelect.value) params.set('sort', sortSelect.value);
      const nextUrl = params.toString() ? `#${params}` : location.pathname + location.search;
      history.replaceState(null, '', nextUrl);
    }

    function updateFacetAvailability(hasMatches) {
      FACETS.forEach(facet => {
        let anyAvailable = false;
        filterAside.querySelectorAll(`input[data-k="${facet.key}"]`).forEach(input => {
          const count = PRODUCTS.filter(
            p => matchesFilters(p, facet.key) && facet.values(p).includes(input.value)
          ).length;
          input.disabled = !count && !input.checked;
          input.closest('.fo')?.classList.toggle('off', input.disabled);
          if (count || input.checked) anyAvailable = true;
        });
        const detailsEl = filterAside.querySelector(`details[data-k="${facet.key}"]`);
        if (detailsEl) detailsEl.hidden = hasMatches && !anyAvailable;
      });
    }

    function drawCatalog(shouldSyncHash = false) {
      if (shouldSyncHash) syncUrlHash();
      const filtered = PRODUCTS.filter(p => matchesFilters(p));
      if (sortSelect.value) {
        const direction = Number(sortSelect.value);
        filtered.sort((a, b) => (a.price - b.price) * direction);
      }

      updateFacetAvailability(filtered.length > 0);

      const activeFilterCount = FACETS.reduce((sum, facet) => sum + selected[facet.key].size, 0);
      const clearBtn = $('#fclear', filterAside);
      if (clearBtn) clearBtn.hidden = !activeFilterCount;
      $('#fcount').textContent = activeFilterCount ? ` (${activeFilterCount})` : '';
      $('#rcount').textContent = `${filtered.length} of ${PRODUCTS.length} products`;

      grid.innerHTML = filtered.length
        ? filtered
            .map(product => {
              const grade = product.specs.find(s => /^Grade [AB]$/.test(s));
              const subtitle = grade ? `${product.specs[0]} · ${grade}` : product.specs[0];
              const detailHref = `product.html?id=${encodeURIComponent(product.id)}`;
              return `
                <article class="card">
                  <a class="card-link" href="${detailHref}">
                    ${renderThumb(product)}
                    <h3>${escapeHtml(product.name)}</h3>
                  </a>
                  <p class="card-meta">${escapeHtml(subtitle)}</p>
                  <span class="price">${product.laptop ? '<small>from</small> ' : ''}${formatUsd(product.price)}</span>
                  ${
                    product.laptop
                      ? `<a class="btn ghost" href="${detailHref}">Buy now</a>`
                      : `<button class="btn ghost" type="button" data-id="${escapeHtml(product.id)}">Add to cart</button>`
                  }
                </article>`;
            })
            .join('')
        : '<p class="empty">No products match your search or filters. Clear a filter to see more items.</p>';

      bindThumbImages(grid);
      emitChange();
    }

    filterAside.onchange = event => {
      const input = event.target;
      if (input.dataset.k) {
        selected[input.dataset.k][input.checked ? 'add' : 'delete'](input.value);
        drawCatalog(true);
      }
    };

    const setFiltersVisible = isOpen => {
      shopGrid.classList.toggle('nof', !isOpen);
      filterToggleBtn.setAttribute('aria-expanded', String(isOpen));
      filterAside.inert = !isOpen;
    };

    const tools = $('.tools');
    const shopSection = $('#shop');

    filterToggleBtn.onclick = () => {
      const opening = shopGrid.classList.contains('nof');
      setFiltersVisible(opening);
      if (opening && matchMedia('(max-width: 800px)').matches && shopSection) {
        const toolsBottom = tools ? tools.getBoundingClientRect().bottom : 0;
        if (filterAside.getBoundingClientRect().top < toolsBottom - 4) {
          shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };
    setFiltersVisible(!matchMedia('(max-width: 800px)').matches);

    grid.onclick = event => {
      const btn = event.target.closest('[data-id]');
      if (btn) openProductAction(btn.dataset.id);
    };

    searchInput.oninput = () => drawCatalog(true);
    sortSelect.onchange = () => drawCatalog(true);

    readStateFromHash();
    renderFilterSidebar();
    drawCatalog(false);

    // Smoothly re-sync filters when navigating categories via header/mega-menu links
    window.addEventListener('hashchange', () => {
      readStateFromHash();
      renderFilterSidebar();
      drawCatalog(false);
    });

    if (tools && shopSection) {
      const syncStickyState = () => {
        const hdrOffset =
          parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-offset')) ||
          (matchMedia('(max-width: 800px)').matches ? 102 : 66);
        const offset = document.body.classList.contains('pill-off') ? 0 : hdrOffset;
        tools.classList.toggle('stuck', shopSection.getBoundingClientRect().top <= offset + 1);
      };
      window.addEventListener('scroll', syncStickyState, { passive: true });
      window.addEventListener('resize', syncStickyState, { passive: true });
      window.addEventListener('gantry:pill', syncStickyState);
      syncStickyState();
    }
  }

  // --------------------------------------------------------------------------
  // Home Page: Dynamic Category Meta & Hero Video Playback
  // --------------------------------------------------------------------------
  function initHomePage() {
    document.querySelectorAll('[data-cat]').forEach(tile => {
      const list = PRODUCTS.filter(p => p.cat === tile.dataset.cat);
      if (!list.length) return;
      const lowestPrice = Math.min(...list.map(p => p.price));
      const meta = $('.meta', tile);
      if (meta) {
        meta.textContent = `${list.length} products, from ${formatUsd(lowestPrice)}`;
      }
    });

    bindThumbImages(document);

    const heroVideo = $('.hero2 .bg');
    if (heroVideo) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroVideo.pause();
        return;
      }
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.playsInline = true;
      heroVideo.loop = false;

      let armed = false;
      const armRetryOnInteraction = () => {
        if (armed) return;
        armed = true;
        const retry = () => {
          if (heroVideo.paused && !heroVideo.ended) {
            heroVideo.play().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', retry, { once: true });
        window.addEventListener('keydown', retry, { once: true });
      };

      const startPlayback = () => {
        if (!heroVideo.paused || heroVideo.ended) return;
        const playPromise = heroVideo.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(armRetryOnInteraction);
        }
      };

      if (heroVideo.readyState >= 2) startPlayback();
      ['loadeddata', 'canplay', 'canplaythrough'].forEach(ev =>
        heroVideo.addEventListener(ev, startPlayback, { once: true })
      );
      window.addEventListener('load', startPlayback, { once: true });
      window.addEventListener('pageshow', startPlayback);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) startPlayback();
      });
    }
  }

  // --------------------------------------------------------------------------
  // Policy Interpolation & Cross-Tab Sync
  // --------------------------------------------------------------------------
  function initPolicyCopy() {
    document.querySelectorAll('[data-p]').forEach(el => {
      const value = POLICY[el.dataset.p];
      if (value !== undefined) el.textContent = value;
    });
  }

  window.addEventListener('storage', event => {
    if (event.key === null || event.key === STORAGE_KEYS.cart) {
      loadCart();
      renderCartIndicators();
      if (isModalOpen() && refreshOpenModal) refreshOpenModal();
      emitChange();
    }
    if (event.key === null || event.key === STORAGE_KEYS.session) {
      renderAuthIndicators();
      emitChange();
    }
  });

  // Public API used by chrome.js
  window.Gantry = {
    ICONS,
    formatUsd,
    escapeHtml,
    renderThumb,
    bindThumbImages,
    getCart: () => cart.slice(),
    getCartCount,
    getSession,
    getOrders,
    signOut: () => {
      setSession(null);
      showToast('You have been signed out.');
    },
    getRemainingStock,
    updateCartQty,
    openCartModal,
    openCheckoutModal,
    openAccountModal,
    renderHeaderState: () => {
      renderCartIndicators();
      renderAuthIndicators();
    }
  };

  // --------------------------------------------------------------------------
  // Apple-Style Product Detail Page (product.html)
  // --------------------------------------------------------------------------
  function initProductPage() {
    const root = $('#pdp-root');
    if (!root) return;

    const params = new URLSearchParams(location.search);
    const hashParams = new URLSearchParams(location.hash.slice(1));
    const productId = params.get('id') || hashParams.get('id') || '';
    const product = PRODUCTS.find(item => item.id === productId);

    if (!product) {
      document.title = 'Product not found | Gantry';
      root.innerHTML = `
        <div class="pdp-missing">
          <p class="pdp-eyebrow">Catalog</p>
          <h1>Product not found</h1>
          <p class="cat">This item is unavailable or the product link is incomplete.</p>
          <a class="btn" href="shop.html">Browse all products</a>
        </div>`;
      return;
    }

    document.title = `${product.name} | Gantry`;

    const rawGallery =
      Array.isArray(product.imgs) && product.imgs.length
        ? product.imgs.slice()
        : product.img
          ? [product.img]
          : [];
    let gallery = rawGallery.slice();
    let activeIdx = 0;

    const grade = product.specs.find(s => /^Grade [AB]$/.test(s)) || '';
    const selection = product.laptop ? { ram: 16, ssd: 512, os: 'Linux' } : null;

    const buildOptionGroup = (key, legend, formatLabel) => `
      <fieldset class="opt">
        <legend>${legend}</legend>
        <div class="seg">
          ${Object.keys(OPT[key])
            .map(val => {
              const delta = OPT[key][val];
              const checked = String(selection[key]) === val ? 'checked' : '';
              return `<label><input type="radio" name="${key}" value="${val}" ${checked}>${formatLabel(val)}${delta ? ` (+$${delta})` : ''}</label>`;
            })
            .join('')}
        </div>
      </fieldset>`;

    const boxItems = product.laptop
      ? [
          `Refurbished ${product.name}`,
          'Compatible AC power adapter & power cord',
          'Pre-installed Linux or Windows OS (configured to order)',
          `${POLICY.burnInHours}-hour burn-in & condition grade verification sheet`
        ]
      : product.cat === 'cooling'
        ? [
            product.name,
            'Power adapter & connection cable',
            'Foam intake seal & quick setup notes',
            `${POLICY.warrantyDays}-day Gantry hardware warranty`
          ]
        : [
            product.name,
            'Anti-static protective packaging',
            'Pre-tested before dispatch',
            `${POLICY.warrantyDays}-day Gantry hardware warranty`
          ];

    const batteryText = (product.specs[2] || '').replace(/^Battery health\s+/i, '') || '80%+ verified';
    const overviewLines = product.laptop
      ? [
          `Refurbished enterprise ${product.name}`,
          `${product.specs[0] || 'Enterprise processor'}`,
          `${product.specs[1] || 'FHD IPS display'}`,
          `Configurable 16GB or 32GB DDR4 memory`,
          `Configurable 512GB or 1TB NVMe SSD storage`,
          `Tested battery health: ${batteryText}`,
          `Cosmetic condition: ${grade || 'Inspected'}`,
          `Pre-installed Linux or licensed Windows included`
        ]
      : [
          product.name,
          CATS[product.cat],
          ...product.specs,
          `Backed by Gantry's ${POLICY.warrantyDays}-day hardware warranty`
        ];

    const featureBlocks = product.laptop
      ? [
          {
            title: `${product.specs[1] || 'Crisp anti-glare FHD display'}.`,
            body: `Work comfortably through long coding, writing, and study sessions with a clear ${product.specs[1] || 'Full HD IPS'} panel inspected for clean uniformity and zero dead-pixel defects.`
          },
          {
            title: `Enterprise performance with ${product.specs[0] || 'business-class silicon'}.`,
            body: `Built for everyday multitasking, compilers, containers, and browser-heavy workflows. Pair with up to 32GB DDR4 memory and a 1TB NVMe SSD right before checkout.`
          },
          {
            title: `Verified battery health (${batteryText}).`,
            body: `Every laptop goes through battery diagnostics before listing so you know exact remaining capacity upfront — 85%+ on Grade A units and 80%+ on Grade B units.`
          },
          {
            title: `Ready to work out of the box.`,
            body: `Choose Linux or a licensed Windows install at no extra charge. Every system is securely wiped, updated, and stress-tested for ${POLICY.burnInHours} hours before dispatch.`
          }
        ]
      : product.cat === 'cooling'
        ? [
            {
              title: 'High-pressure active cooling.',
              body: `Designed with ${product.specs[0]?.toLowerCase() || 'high-pressure airflow'} to push cool air directly through laptop bottom intakes and reduce thermal throttling under sustained loads.`
            },
            {
              title: `Broad laptop fit (${product.specs[1] || 'up to 17.3"'}).`,
              body: `Fits 14-inch business ultrabooks through 15.6-inch and 17.3-inch mobile workstations with a stable, non-slip deck.`
            },
            {
              title: 'Built for long sessions.',
              body: `Keeps CPU and GPU boost clocks steadier during rendering, compiling, or extended desk work while protecting long-term component health.`
            }
          ]
        : [
            {
              title: 'Drop-in workstation upgrade.',
              body: `Built to ${product.specs[0] || 'enterprise'} standards for straightforward installation in compatible ThinkPad, Latitude, EliteBook, ZBook, and Precision systems.`
            },
            {
              title: 'Faster boot and multitasking.',
              body: `Expand capacity and bandwidth (${product.specs.join(', ')}) for snappier builds, larger datasets, and smoother virtual machines.`
            },
            {
              title: 'Tested before dispatch.',
              body: `Every upgrade module is verified before shipping and backed by Gantry's ${POLICY.warrantyDays}-day hardware warranty.`
            }
          ];

    const officialSpecs = TECH_SPECS && TECH_SPECS[product.id];
    const techSpecGroups = officialSpecs
      ? [
          ...officialSpecs,
          {
            title: product.laptop ? 'Operating System & Warranty' : 'Warranty',
            lines: product.laptop
              ? [
                  'Linux or licensed Windows (pre-installed, included at no extra cost)',
                  `${POLICY.burnInHours}-hour stress, thermal, and memory burn-in`,
                  `${POLICY.warrantyDays}-day Gantry hardware warranty`
                ]
              : [
                  `${POLICY.warrantyDays}-day Gantry hardware warranty`,
                  `Free shipping on orders $${POLICY.freeShippingMin}+`
                ]
          }
        ]
      : product.laptop
        ? [
            {
              title: 'Processor',
              lead: product.specs[0] || 'Enterprise Processor',
              lines: ['Thermal and sustained load verified during 72-hour burn-in']
            },
            {
              title: 'Display',
              lead: product.specs[1] || 'FHD IPS Display',
              lines: ['Full HD (1920 × 1080) anti-glare IPS panel']
            },
            {
              title: 'Testing & Warranty',
              lines: [
                `${POLICY.burnInHours}-hour burn-in`,
                `${POLICY.warrantyDays}-day Gantry hardware warranty`
              ]
            }
          ]
        : [
            {
              title: 'Specifications',
              lead: product.name,
              lines: product.specs
            }
          ];

    const sameCat = PRODUCTS.filter(p => p.cat === product.cat && p.id !== product.id);
    const companion = product.laptop
      ? [
          ...sameCat.slice(0, 2),
          ...PRODUCTS.filter(p => p.cat === 'cooling').slice(0, 1),
          ...PRODUCTS.filter(p => p.cat === 'upgrades').slice(0, 1)
        ]
      : [
          ...sameCat.slice(0, 3),
          ...PRODUCTS.filter(p => p.cat !== product.cat).slice(0, 4 - Math.min(3, sameCat.length))
        ];

    const iconMarkup = PLACEHOLDER_SVG[product.cat] || PLACEHOLDER_SVG.cooling;

    root.innerHTML = `
      <nav class="pdp-crumb" aria-label="Breadcrumb">
        <a href="shop.html">Shop</a>
        <span aria-hidden="true">/</span>
        <a href="shop.html#cat=${encodeURIComponent(product.cat)}">${escapeHtml(CATS[product.cat])}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${escapeHtml(product.name)}</span>
      </nav>

      <section class="pdp-hero">
        <div class="pdp-media" id="pdp-media">
          <div class="pdp-stage" id="pdp-stage">
            <svg class="pdp-fallback" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${iconMarkup}</svg>
            ${
              gallery.length
                ? `<img id="pdp-main-img" src="${escapeHtml(gallery[0])}" alt="${escapeHtml(product.name)} — photo 1 of ${gallery.length}">`
                : ''
            }
            ${
              gallery.length > 1
                ? `<button type="button" class="pdp-nav prev" id="pdp-prev" aria-label="Previous photo">
                     <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L6 9l5 5"/></svg>
                   </button>
                   <button type="button" class="pdp-nav next" id="pdp-next" aria-label="Next photo">
                     <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l5 5-5 5"/></svg>
                   </button>
                   <span class="pdp-counter" id="pdp-counter" aria-live="polite">1 / ${gallery.length}</span>`
                : ''
            }
          </div>
          <div class="pdp-thumbs" id="pdp-thumbs"${gallery.length <= 1 ? ' hidden' : ''}></div>
        </div>

        <div class="pdp-info">
          <div class="pdp-eyebrow-row">
            <span class="pdp-eyebrow">${escapeHtml(CATS[product.cat])}</span>
            ${grade ? `<span class="pill-tag">${escapeHtml(grade)}</span>` : ''}
          </div>
          <h1>${escapeHtml(product.name)}</h1>
          <div class="pdp-price-row">
            <span class="price pdp-price" id="pdp-price"></span>
            <span class="pdp-stock" id="pdp-stock"></span>
          </div>
          <p class="pdp-ship-note" id="pdp-ship-note"></p>

          <ul class="pdp-highlights">
            ${product.specs
              .filter(spec => !grade || spec !== grade)
              .map(spec => `<li>${escapeHtml(spec)}</li>`)
              .join('')}
            ${
              product.laptop
                ? `<li>${POLICY.burnInHours}-hour burn-in tested</li>
                   <li>${POLICY.warrantyDays}-day hardware warranty</li>`
                : `<li>${POLICY.warrantyDays}-day hardware warranty</li>`
            }
          </ul>

          ${
            product.laptop
              ? `<div class="pdp-config" id="pdp-config">
                   ${buildOptionGroup('ram', 'Memory', v => `${v}GB DDR4`)}
                   ${buildOptionGroup('ssd', 'Storage', v => `${formatStorage(v)} NVMe`)}
                   ${buildOptionGroup('os', 'Pre-installed OS', v => v)}
                 </div>
                 <div class="sum" id="pdp-summary"></div>`
              : ''
          }

          <div class="pdp-actions">
            <button type="button" class="btn pdp-add" id="pdp-add">Add to cart</button>
            <button type="button" class="btn ghost" id="pdp-view-cart">View cart</button>
          </div>

          <div class="pdp-trust">
            <span>${POLICY.warrantyDays}-day warranty</span>
            <span>${POLICY.burnInHours}-hour burn-in</span>
            <span>Free shipping $${POLICY.freeShippingMin}+</span>
          </div>
        </div>
      </section>

      <div class="pdp-accordions">
        <details class="pdp-acc" open>
          <summary>Product Information</summary>
          <div class="pdp-info-rows">
            <div class="pdp-info-row">
              <h3>Overview</h3>
              <div class="pdp-lines">
                ${overviewLines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}
              </div>
            </div>

            <div class="pdp-info-row">
              <h3>Gantry Certified Refurbished Products</h3>
              <div class="pdp-lines">
                <p>Quality enterprise hardware at transparent prices</p>
                <p>Rigorous <a href="support.html">${POLICY.burnInHours}-hour burn-in process</a> prior to sale</p>
                <p>Covered by Gantry&rsquo;s <a href="support.html">${POLICY.warrantyDays}-day hardware warranty</a></p>
                <p>Verified battery health (85%+ Grade A, 80%+ Grade B) and drive diagnostics</p>
                <p>Free shipping on orders of $${POLICY.freeShippingMin} or more</p>
                <p>Supplies are limited</p>
              </div>
            </div>

            <div class="pdp-info-row">
              <h3>What&rsquo;s in the Box</h3>
              <div class="pdp-lines">
                ${boxItems.map(item => `<p>${escapeHtml(item)}</p>`).join('')}
              </div>
            </div>
          </div>
        </details>

        <details class="pdp-acc" open>
          <summary>Features</summary>
          <div class="pdp-acc-body">
            <div class="pdp-features">
              ${featureBlocks
                .map(
                  feat => `
                <div class="pdp-feat">
                  <h4>${escapeHtml(feat.title)}</h4>
                  <p>${escapeHtml(feat.body)}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </details>

        <details class="pdp-acc" open>
          <summary>Tech Specs</summary>
          <div class="pdp-acc-body">
            <div class="pdp-spec-groups">
              ${techSpecGroups
                .map(
                  grp => `
                <div class="pdp-spec-group">
                  <h4>${escapeHtml(grp.title)}</h4>
                  ${grp.lead ? `<p class="pdp-spec-lead">${escapeHtml(grp.lead)}</p>` : ''}
                  ${grp.lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}
                </div>`
                )
                .join('')}
            </div>
          </div>
        </details>
      </div>

      ${
        companion.length
          ? `<section class="pdp-section" aria-labelledby="pdp-rel-h">
               <div class="pdp-sec-head">
                 <h2 id="pdp-rel-h">${product.laptop ? 'Also consider &amp; pair with' : 'More from Gantry'}</h2>
                 <a class="pdp-link" href="shop.html">View all products</a>
               </div>
               <div class="grid pdp-related">
                 ${companion
                   .map(item => {
                     const itemGrade = item.specs.find(s => /^Grade [AB]$/.test(s));
                     const sub = itemGrade ? `${item.specs[0]} · ${itemGrade}` : item.specs[0];
                     const href = `product.html?id=${encodeURIComponent(item.id)}`;
                     return `
                       <article class="card">
                         <a class="card-link" href="${href}">
                           ${renderThumb(item)}
                           <h3>${escapeHtml(item.name)}</h3>
                         </a>
                         <p class="card-meta">${escapeHtml(sub)}</p>
                         <span class="price">${item.laptop ? '<small>from</small> ' : ''}${formatUsd(item.price)}</span>
                         <a class="btn ghost" href="${href}">${item.laptop ? 'View &amp; configure' : 'View product'}</a>
                       </article>`;
                   })
                   .join('')}
               </div>
             </section>`
          : ''
      }`;

    bindThumbImages(root);

    // Gallery controller
    const stage = $('#pdp-stage', root);
    const mainImg = $('#pdp-main-img', root);
    const thumbsEl = $('#pdp-thumbs', root);
    const counterEl = $('#pdp-counter', root);
    const prevBtn = $('#pdp-prev', root);
    const nextBtn = $('#pdp-next', root);

    const syncGalleryControls = () => {
      const hasMulti = gallery.length > 1;
      if (thumbsEl) thumbsEl.hidden = !hasMulti;
      if (prevBtn) prevBtn.hidden = !hasMulti;
      if (nextBtn) nextBtn.hidden = !hasMulti;
      if (counterEl) {
        counterEl.hidden = !hasMulti;
        counterEl.textContent = `${activeIdx + 1} / ${gallery.length}`;
      }
    };

    const showSlide = idx => {
      if (!gallery.length || !mainImg) return;
      activeIdx = ((idx % gallery.length) + gallery.length) % gallery.length;
      mainImg.src = gallery[activeIdx];
      mainImg.alt = `${product.name} — photo ${activeIdx + 1} of ${gallery.length}`;
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.pdp-thumb').forEach((btn, i) => {
          btn.setAttribute('aria-pressed', String(i === activeIdx));
          btn.classList.toggle('active', i === activeIdx);
        });
      }
      syncGalleryControls();
    };

    const renderThumbs = () => {
      if (!thumbsEl) return;
      thumbsEl.innerHTML = gallery
        .map(
          (src, idx) => `
          <button type="button" class="pdp-thumb${idx === activeIdx ? ' active' : ''}" data-idx="${idx}" aria-pressed="${idx === activeIdx}" aria-label="View photo ${idx + 1} of ${gallery.length}">
            <img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async">
          </button>`
        )
        .join('');
      thumbsEl.querySelectorAll('img').forEach((img, idx) => {
        img.addEventListener(
          'error',
          () => {
            const badSrc = gallery[idx];
            gallery = gallery.filter(u => u !== badSrc);
            if (activeIdx >= gallery.length) activeIdx = Math.max(0, gallery.length - 1);
            renderThumbs();
            if (gallery.length) showSlide(activeIdx);
            else if (stage) stage.classList.remove('loaded');
          },
          { once: true }
        );
      });
      syncGalleryControls();
    };

    if (mainImg) {
      const markStageLoaded = () => stage.classList.add('loaded');
      if (mainImg.complete && mainImg.naturalWidth > 0) markStageLoaded();
      mainImg.addEventListener('load', markStageLoaded);
      mainImg.addEventListener('error', () => {
        const failed = gallery[activeIdx];
        gallery = gallery.filter(u => u !== failed);
        if (gallery.length) {
          activeIdx = Math.min(activeIdx, gallery.length - 1);
          renderThumbs();
          showSlide(activeIdx);
        } else {
          mainImg.remove();
          stage.classList.remove('loaded');
          syncGalleryControls();
        }
      });
    }

    if (gallery.length > 1) {
      renderThumbs();
      thumbsEl.addEventListener('click', event => {
        const btn = event.target.closest('.pdp-thumb');
        if (btn) showSlide(Number(btn.dataset.idx));
      });
      if (prevBtn) prevBtn.onclick = () => showSlide(activeIdx - 1);
      if (nextBtn) nextBtn.onclick = () => showSlide(activeIdx + 1);

      let touchStartX = 0;
      let touchStartY = 0;
      stage.addEventListener(
        'touchstart',
        event => {
          const t = event.changedTouches[0];
          touchStartX = t.clientX;
          touchStartY = t.clientY;
        },
        { passive: true }
      );
      stage.addEventListener(
        'touchend',
        event => {
          const t = event.changedTouches[0];
          const dx = t.clientX - touchStartX;
          const dy = t.clientY - touchStartY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            showSlide(dx < 0 ? activeIdx + 1 : activeIdx - 1);
          }
        },
        { passive: true }
      );

      document.addEventListener('keydown', event => {
        if (isModalOpen() || gallery.length <= 1) return;
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
        if (event.key === 'ArrowLeft') showSlide(activeIdx - 1);
        else if (event.key === 'ArrowRight') showSlide(activeIdx + 1);
      });
    }

    // Live price, stock, and build summary
    const priceEl = $('#pdp-price', root);
    const stockEl = $('#pdp-stock', root);
    const shipNoteEl = $('#pdp-ship-note', root);
    const summaryEl = $('#pdp-summary', root);
    const addBtn = $('#pdp-add', root);
    const configEl = $('#pdp-config', root);

    const syncProductState = () => {
      const unitPrice = selection ? calcConfigPrice(product, selection) : product.price;
      const remaining = getRemainingStock(product);
      const inCart = getReservedQty(product.id);

      priceEl.textContent = formatUsd(unitPrice);
      stockEl.className = `pdp-stock ${remaining < 6 ? 'stock-low' : 'stock-ok'}`;
      stockEl.textContent =
        remaining > 0
          ? `${remaining} in stock${inCart ? ` (${inCart} in cart)` : ''}`
          : 'All units in your cart';

      shipNoteEl.textContent =
        unitPrice >= POLICY.freeShippingMin
          ? 'Qualifies for free shipping at checkout.'
          : `Free shipping on orders $${POLICY.freeShippingMin}+ (or $${POLICY.shippingFee} flat rate).`;

      if (summaryEl && selection) {
        summaryEl.innerHTML = `
          <p>Base unit: ${escapeHtml(product.specs.slice(0, 2).join(', '))}</p>
          <p>Your build: ${escapeHtml(formatConfig(selection))}</p>
          <p>Included: ${POLICY.warrantyDays}-day warranty, ${POLICY.burnInHours}-hour burn-in</p>`;
      }

      addBtn.disabled = remaining < 1;
      addBtn.textContent =
        remaining < 1 ? 'All units in your cart' : `Add to cart — ${formatUsd(unitPrice)}`;
    };

    if (configEl && selection) {
      configEl.addEventListener('change', event => {
        const { name, value } = event.target;
        if (name in selection) {
          selection[name] = name === 'os' ? value : Number(value);
          syncProductState();
        }
      });
    }

    addBtn.onclick = () => {
      addToCart(product, selection ? { ...selection } : null);
      syncProductState();
    };
    $('#pdp-view-cart', root).onclick = openCartModal;

    window.addEventListener('gantry:change', syncProductState);
    syncProductState();
  }

  // Boot sequence (chrome.js syncs header cart/auth badges once injected)
  loadCart();
  initPolicyCopy();
  initHomePage();
  initShopPage();
  initProductPage();
})(
  ...(typeof PRODUCTS !== 'undefined'
    ? [OPT, CATS, POLICY, PRODUCTS, typeof TECH_SPECS !== 'undefined' ? TECH_SPECS : {}]
    : (d => [d.OPT, d.CATS, d.POLICY, d.PRODUCTS, d.TECH_SPECS || {}])(require('./data.js')))
);
