// Shared Page Chrome: Skip Link, Floating Header Pill, Desktop Hover Mega-Menu, and Footer.

(() => {
  const Gantry = window.Gantry;
  if (!Gantry) return;

  const NAV_CATEGORIES = {
    laptops: 'Laptops',
    cooling: 'Cooling',
    upgrades: 'Upgrades'
  };

  const NAV_PAGES = [['support.html', 'Warranty', 'warranty']];
  const currentPage = document.body.dataset.page;
  const CHEVRON_SVG =
    '<svg class="chev" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1.5L6 6l-4.5 4.5"/></svg>';

  // Inject header, mega-menu container, and footer
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<a class="skip" href="#main">Skip to content</a>
     <header class="top">
       <div class="wrap">
         <span class="nav-hl" aria-hidden="true"></span>
         <a class="brand" href="index.html">Gantry<b>.</b></a>
         <nav aria-label="Main">
           ${Object.entries(NAV_CATEGORIES)
             .map(([cat, label]) => `<a href="shop.html#cat=${cat}" data-m="${cat}">${label}</a>`)
             .join('')}
           ${NAV_PAGES.map(
             ([href, label, menuKey]) =>
               `<a href="${href}" data-m="${menuKey}"${href === currentPage ? ' aria-current="page"' : ''}>${label}</a>`
           ).join('')}
         </nav>
         <div class="hdr-actions">
           <button type="button" class="acctbtn" data-m="account" aria-label="Sign in or create account">Sign in</button>
           <button type="button" class="cartbtn" data-m="cart" aria-label="Open cart, 0 items">Cart <span class="n" aria-hidden="true">0</span></button>
         </div>
       </div>
     </header>
     <div class="mega" id="mega"></div>
     <div class="mscrim"></div>`
  );

  document.body.insertAdjacentHTML(
    'beforeend',
    `<footer>
       <div class="wrap">
         <span>Gantry Refurbished IT &mdash; Student E-Commerce Demo.</span>
         <div class="footer-links">
           <a href="shop.html">Shop</a>
           <a href="support.html">Warranty &amp; Grading</a>
         </div>
       </div>
     </footer>`
  );

  const header = document.querySelector('header.top');
  const headerWrap = header.querySelector('.wrap');
  const navHighlight = header.querySelector('.nav-hl');
  const mega = document.getElementById('mega');
  const MENU_ORDER = [...Object.keys(NAV_CATEGORIES), 'warranty', 'account', 'cart'];

  function syncHeaderOffset() {
    const h = Math.ceil(header.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--hdr-offset', `${h + 16}px`);
    }
  }

  function moveHighlightTo(target) {
    if (!target || matchMedia('(max-width: 800px)').matches) return;
    const wrapRect = headerWrap.getBoundingClientRect();
    const itemRect = target.getBoundingClientRect();
    const wasVisible = navHighlight.classList.contains('on');

    if (!wasVisible) navHighlight.classList.add('snap');
    navHighlight.style.setProperty('--hl-x', `${itemRect.left - wrapRect.left}px`);
    navHighlight.style.setProperty('--hl-y', `${itemRect.top - wrapRect.top}px`);
    navHighlight.style.setProperty('--hl-w', `${itemRect.width}px`);
    navHighlight.style.setProperty('--hl-h', `${itemRect.height}px`);

    if (!wasVisible) {
      void navHighlight.offsetWidth;
      navHighlight.classList.remove('snap');
      navHighlight.classList.add('on');
    }
  }

  function hideHighlight() {
    navHighlight.classList.remove('on');
  }

  // Keep active category highlighted when on shop.html or product.html
  function syncActiveNav() {
    let activeCats = [];
    if (currentPage === 'shop.html') {
      activeCats = (new URLSearchParams(location.hash.slice(1)).get('cat') || '').split(',');
    } else if (currentPage === 'product.html') {
      const pid = new URLSearchParams(location.search).get('id');
      const prod = PRODUCTS.find(p => p.id === pid);
      if (prod) activeCats = [prod.cat];
    } else {
      return;
    }
    header.querySelectorAll('nav a[data-m]').forEach(link => {
      if (link.dataset.m in NAV_CATEGORIES) {
        if (activeCats.includes(link.dataset.m)) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    });
  }

  // Build desktop hover mega-menu panels
  const buildCategoryPanel = cat => `
    <div class="mp" data-c="${cat}">
      <p class="mt">${Gantry.escapeHtml(CATS[cat])}</p>
      <div class="mg">
        ${PRODUCTS.filter(p => p.cat === cat)
          .slice(0, 3)
          .map(
            p => `
          <a class="mti" href="product.html?id=${encodeURIComponent(p.id)}">
            <div aria-hidden="true">${Gantry.renderThumb(p)}</div>
            <span class="tn">${Gantry.escapeHtml(p.name)}</span>
          </a>`
          )
          .join('')}
        <div class="ml">
          <a href="shop.html#cat=${cat}">All ${NAV_CATEGORIES[cat]}${CHEVRON_SVG}</a>
          <a href="shop.html">Shop all${CHEVRON_SVG}</a>
        </div>
      </div>
    </div>`;

  const buildWarrantyPanel = () => `
    <div class="mp" data-c="warranty">
      <p class="mt">Warranty &amp; grading</p>
      <div class="mg">
        <a class="mti" href="support.html">
          <div class="mc"><b>${POLICY.warrantyDays} days</b><span>Hardware faults repaired or replaced</span></div>
          <span class="tn">Warranty coverage</span>
        </a>
        <a class="mti" href="support.html">
          <div class="mc"><b>${POLICY.burnInHours} hours</b><span>Stress, battery &amp; drive health checks</span></div>
          <span class="tn">Burn-in testing</span>
        </a>
        <a class="mti" href="support.html">
          <div class="mc"><b>Grade A / B</b><span>85%+ and 80%+ battery health</span></div>
          <span class="tn">Condition grading</span>
        </a>
        <div class="ml">
          <a href="support.html">Warranty &amp; grading${CHEVRON_SVG}</a>
          <a href="shop.html">Shop all${CHEVRON_SVG}</a>
        </div>
      </div>
    </div>`;

  const buildAccountPanelContent = () => {
    const session = Gantry.getSession();
    if (session) {
      const userOrders = Gantry.getOrders().filter(
        order => order.email === session.email.toLowerCase()
      );
      const cartCount = Gantry.getCartCount();
      return `
        <p class="mt">Your account (${Gantry.escapeHtml(session.name)})</p>
        <div class="mg">
          <button type="button" class="mti" data-open-account="login">
            <div class="mc"><b>Signed in</b><span>${Gantry.escapeHtml(session.email)}</span></div>
            <span class="tn">Profile details</span>
          </button>
          <button type="button" class="mti" data-open-account="login">
            <div class="mc"><b>${userOrders.length} ${userOrders.length === 1 ? 'order' : 'orders'}</b><span>View your saved demo order history</span></div>
            <span class="tn">Order history</span>
          </button>
          <button type="button" class="mti" data-view-cart>
            <div class="mc"><b>Cart (${cartCount})</b><span>Review items and check out</span></div>
            <span class="tn">Open cart</span>
          </button>
          <div class="ml">
            <button type="button" data-open-account="login">Account &amp; orders${CHEVRON_SVG}</button>
            <button type="button" data-sign-out>Sign out${CHEVRON_SVG}</button>
            <a href="shop.html">Shop all${CHEVRON_SVG}</a>
          </div>
        </div>`;
    }

    return `
      <p class="mt">Customer account</p>
      <div class="mg">
        <button type="button" class="mti" data-open-account="login">
          <div class="mc"><b>Sign in</b><span>Access saved checkout details &amp; orders</span></div>
          <span class="tn">Existing account</span>
        </button>
        <button type="button" class="mti" data-open-account="register">
          <div class="mc"><b>Create account</b><span>Register in seconds for faster checkout</span></div>
          <span class="tn">New customer</span>
        </button>
        <button type="button" class="mti" data-open-account="login">
          <div class="mc"><b>Demo login</b><span>demo@gantry.store / gantry123</span></div>
          <span class="tn">Quick demo access</span>
        </button>
        <div class="ml">
          <button type="button" data-open-account="login">Sign in${CHEVRON_SVG}</button>
          <button type="button" data-open-account="register">Create account${CHEVRON_SVG}</button>
          <a href="shop.html">Shop all${CHEVRON_SVG}</a>
        </div>
      </div>`;
  };

  const buildCartPanelContent = () => {
    const items = Gantry.getCart();
    const previewCards = items
      .slice(0, 3)
      .map(line => {
        const href = `product.html?id=${encodeURIComponent(line.product.id)}`;
        return `
        <div class="mti mti-cart">
          <a class="mti-link" href="${href}">
            <div aria-hidden="true">${Gantry.renderThumb(line.product)}</div>
            <span class="tn">${Gantry.escapeHtml(line.product.name)} &mdash; ${Gantry.formatUsd(line.price * line.qty)}</span>
          </a>
          <div class="cqty">
            <button type="button" data-cart-d="-1" data-cart-key="${Gantry.escapeHtml(line.key)}" aria-label="Decrease quantity of ${Gantry.escapeHtml(line.product.name)}">${Gantry.ICONS.minus}</button>
            <span>${line.qty}</span>
            <button type="button" data-cart-d="1" data-cart-key="${Gantry.escapeHtml(line.key)}" ${Gantry.getRemainingStock(line.product) < 1 ? 'disabled' : ''} aria-label="Increase quantity of ${Gantry.escapeHtml(line.product.name)}">${Gantry.ICONS.plus}</button>
          </div>
        </div>`;
      })
      .join('')
      .replaceAll('loading="lazy"', '');

    const extraCount = items.length - 3;
    const extraNote =
      extraCount > 0
        ? `<p class="more-note">+${extraCount} more ${extraCount === 1 ? 'item' : 'items'} in your cart</p>`
        : '';

    const categoryLinks = `
      <div class="mcats">
        <a href="shop.html">All products</a>
        ${Object.entries(CATS)
          .map(([cat, title]) => `<a href="shop.html#cat=${cat}">${Gantry.escapeHtml(title)}</a>`)
          .join('')}
      </div>`;

    return `
      <p class="mt">Your cart${items.length ? '' : ' (empty)'}</p>
      <div class="mg">
        ${previewCards || '<p class="me">Your cart is empty. Add a laptop or an upgrade to start.</p>'}
        <div class="ml">
          <button type="button" data-view-cart>View cart${CHEVRON_SVG}</button>
          <button type="button" data-checkout${items.length ? '' : ' disabled'}>Check out${CHEVRON_SVG}</button>
          <a href="shop.html">Shop all${CHEVRON_SVG}</a>
        </div>
      </div>
      ${extraNote}
      ${categoryLinks}`;
  };

  let currentMenu = null;
  let closeTimer = null;

  function closeMega() {
    mega.classList.remove('on', 'sw');
    [...mega.children].forEach(panel =>
      panel.classList.remove('enter-l', 'enter-r', 'exit-l', 'exit-r')
    );
    currentMenu = null;
    if (!header.matches(':hover')) hideHighlight();
  }

  function scheduleCloseMega() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(closeMega, 150);
  }

  function ensureMegaBuilt() {
    if (mega.firstChild) return;
    mega.innerHTML =
      Object.keys(NAV_CATEGORIES).map(buildCategoryPanel).join('').replaceAll('loading="lazy"', '') +
      buildWarrantyPanel() +
      '<div class="mp" data-c="account"></div>' +
      '<div class="mp" data-c="cart"></div>';
    Gantry.bindThumbImages(mega);
  }

  function refreshAccountPanel() {
    const accountPanel = mega.querySelector('[data-c="account"]');
    if (!accountPanel) return;
    accountPanel.innerHTML = buildAccountPanelContent();
  }

  function refreshCartPanel() {
    const cartPanel = mega.querySelector('[data-c="cart"]');
    if (!cartPanel) return;
    cartPanel.innerHTML = buildCartPanelContent();
    Gantry.bindThumbImages(cartPanel);
  }

  function openMega(menuKey) {
    if (matchMedia('(max-width: 800px)').matches) return;
    clearTimeout(closeTimer);
    ensureMegaBuilt();
    if (menuKey === 'account') refreshAccountPanel();
    if (menuKey === 'cart') refreshCartPanel();

    const wasOpen = mega.classList.contains('on');
    const prevKey = currentMenu;
    mega.classList.toggle('sw', wasOpen);

    if (menuKey !== prevKey) {
      const prevIndex = MENU_ORDER.indexOf(prevKey);
      const nextIndex = MENU_ORDER.indexOf(menuKey);
      const direction = wasOpen && prevIndex !== -1 && nextIndex !== -1
        ? (nextIndex > prevIndex ? 1 : -1)
        : 0;

      [...mega.children].forEach(panel => {
        const isNext = panel.dataset.c === menuKey;
        const isPrev = panel.dataset.c === prevKey;
        panel.classList.remove('enter-l', 'enter-r', 'exit-l', 'exit-r');

        if (isNext) {
          panel.classList.add('cur');
          if (direction !== 0) {
            void panel.offsetWidth;
            panel.classList.add(direction > 0 ? 'enter-r' : 'enter-l');
          }
        } else {
          panel.classList.remove('cur');
          if (isPrev && direction !== 0) {
            panel.classList.add(direction > 0 ? 'exit-l' : 'exit-r');
          }
        }
      });

      currentMenu = menuKey;
    }

    const activeTrigger = header.querySelector(`[data-m="${menuKey}"]`);
    if (activeTrigger) moveHighlightTo(activeTrigger);
    mega.classList.add('on');
  }

  mega.addEventListener('click', event => {
    if (event.target.closest('a[href]')) {
      closeMega();
      return;
    }
    const qtyBtn = event.target.closest('[data-cart-d]');
    if (qtyBtn) {
      const key = qtyBtn.dataset.cartKey;
      const delta = qtyBtn.dataset.cartD;
      Gantry.updateCartQty(key, Number(delta));
      const nextBtn = mega.querySelector(
        `[data-cart-d="${delta}"][data-cart-key="${CSS.escape(key)}"]`
      );
      if (nextBtn && !nextBtn.disabled) nextBtn.focus();
      return;
    }
    const accountBtn = event.target.closest('[data-open-account]');
    if (accountBtn) {
      closeMega();
      Gantry.openAccountModal(accountBtn.dataset.openAccount || 'login');
      return;
    }
    if (event.target.closest('[data-sign-out]')) {
      Gantry.signOut();
      return;
    }
    if (event.target.closest('[data-view-cart]')) {
      closeMega();
      Gantry.openCartModal();
      return;
    }
    if (event.target.closest('[data-checkout]')) {
      closeMega();
      Gantry.openCheckoutModal();
    }
  });

  // Header button clicks (works reliably on both mobile and desktop)
  header.querySelector('.acctbtn').addEventListener('click', () => {
    closeMega();
    Gantry.openAccountModal();
  });

  header.querySelector('.cartbtn').addEventListener('click', () => {
    closeMega();
    Gantry.openCartModal();
  });

  // Desktop hover and keyboard focus interactions for the sliding pill & mega-menu
  const PILL_ITEM_SELECTOR = 'nav a, .acctbtn, .cartbtn';

  header.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const pillItem = event.target.closest(PILL_ITEM_SELECTOR);
    if (pillItem) moveHighlightTo(pillItem);

    const trigger = event.target.closest('[data-m]');
    if (trigger) openMega(trigger.dataset.m);
    else scheduleCloseMega();
  });

  header.addEventListener('pointerleave', () => {
    if (!mega.classList.contains('on')) hideHighlight();
  });

  mega.addEventListener('pointerover', () => {
    clearTimeout(closeTimer);
    if (currentMenu) {
      const activeTrigger = header.querySelector(`[data-m="${currentMenu}"]`);
      if (activeTrigger) moveHighlightTo(activeTrigger);
    }
  });
  [header, mega].forEach(el => el.addEventListener('pointerleave', scheduleCloseMega));

  header.addEventListener('focusin', event => {
    const pillItem = event.target.closest(PILL_ITEM_SELECTOR);
    if (pillItem && pillItem.matches(':focus-visible')) moveHighlightTo(pillItem);

    const trigger = event.target.closest('[data-m]');
    if (trigger && trigger.matches(':focus-visible')) openMega(trigger.dataset.m);
    else closeMega();
  });

  [header, mega].forEach(el =>
    el.addEventListener('focusout', event => {
      const next = event.relatedTarget;
      if (next && (header.contains(next) || mega.contains(next))) return;
      setTimeout(() => {
        const active = document.activeElement;
        if (header.contains(active) || mega.contains(active)) return;
        if (!header.matches(':hover') && !mega.matches(':hover')) {
          closeMega();
          hideHighlight();
        }
      }, 0);
    })
  );

  window.addEventListener('resize', () => {
    syncHeaderOffset();
    if (currentMenu && mega.classList.contains('on')) {
      const activeTrigger = header.querySelector(`[data-m="${currentMenu}"]`);
      if (activeTrigger) moveHighlightTo(activeTrigger);
    } else {
      hideHighlight();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMega();
  });

  // Hide floating pill on scroll down and restore on scroll up
  let lastScrollY = window.scrollY;
  const setHeaderHidden = hidden => {
    if (hidden && header.contains(document.activeElement)) return;
    header.classList.toggle('hide', hidden);
    document.body.classList.toggle('pill-off', hidden);
    if (hidden) closeMega();
    window.dispatchEvent(new CustomEvent('gantry:pill'));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY <= 80) {
        lastScrollY = window.scrollY;
        setHeaderHidden(false);
        return;
      }
      const delta = window.scrollY - lastScrollY;
      if (Math.abs(delta) < 8) return;
      lastScrollY = window.scrollY;
      setHeaderHidden(delta > 0);
    },
    { passive: true }
  );

  header.addEventListener('focusin', () => setHeaderHidden(false));

  window.addEventListener('gantry:change', () => {
    syncActiveNav();
    if (mega.classList.contains('on') && currentMenu === 'account') {
      refreshAccountPanel();
    }
    if (mega.classList.contains('on') && currentMenu === 'cart') {
      refreshCartPanel();
    }
  });

  window.addEventListener('hashchange', syncActiveNav);

  // Sync initial header counters, auth label, offset, and active nav
  syncActiveNav();
  Gantry.renderHeaderState();
  syncHeaderOffset();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderOffset);
  }
})();
