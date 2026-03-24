/* ============================================================
   shared-ui.js  —  Shared Header & Footer Web Components
   Usage:  <script src="/shared-ui.js" defer></script>
           <site-header></site-header>
           <site-footer></site-footer>
   ============================================================ */

/* ─────────────────────────────────────────────
   SITE HEADER
───────────────────────────────────────────── */
class SiteHeader extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._cartCount = 0;
    this._menuOpen = false;
  }

  /* ---------- lifecycle ---------- */
  async connectedCallback() {
    this._render();
    this._bindEvents();
    await this._loadCart();
  }

  /* ---------- public API ---------- */
  // Call this from anywhere to refresh cart badge
  // e.g.  document.querySelector('site-header').refreshCart()
  async refreshCart() {
    await this._loadCart();
  }

  /* ---------- cart fetch ---------- */
  async _loadCart() {
    try {
      // ── Replace with your Azure API endpoint ──────────────
      const res = await fetch(
        (this.getAttribute('api-base') || 'https://your-azure-api.com') + '/cart/summary',
        { credentials: 'include' }
      );
      if (res.ok) {
        const data = await res.json();
        this._cartCount = data.itemCount ?? 0;
      }
    } catch {
      this._cartCount = 0;
    }
    this._updateCartBadge();
  }

  _updateCartBadge() {
    const badge = this.shadowRoot.querySelector('.cart-badge');
    if (!badge) return;
    badge.textContent = this._cartCount;
    badge.style.opacity = this._cartCount > 0 ? '1' : '0';
    badge.style.transform = this._cartCount > 0 ? 'scale(1)' : 'scale(0)';
  }

  /* ---------- event wiring ---------- */
  _bindEvents() {
    const root = this.shadowRoot;

    // hamburger toggle
    root.querySelector('.hamburger')?.addEventListener('click', () => {
      this._menuOpen = !this._menuOpen;
      root.querySelector('.mobile-nav').classList.toggle('open', this._menuOpen);
      root.querySelector('.hamburger').setAttribute('aria-expanded', this._menuOpen);
      root.querySelector('.overlay').classList.toggle('visible', this._menuOpen);
    });

    // close on overlay click
    root.querySelector('.overlay')?.addEventListener('click', () => {
      this._menuOpen = false;
      root.querySelector('.mobile-nav').classList.remove('open');
      root.querySelector('.hamburger').setAttribute('aria-expanded', false);
      root.querySelector('.overlay').classList.remove('visible');
    });

    // scroll behaviour: hide on down, show on up
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const nav = root.querySelector('header');
      if (!nav) return;
      const curr = window.scrollY;
      if (curr > lastY && curr > 80) {
        nav.classList.add('hide');
      } else {
        nav.classList.remove('hide');
      }
      nav.classList.toggle('scrolled', curr > 10);
      lastY = curr;
    }, { passive: true });
  }

  /* ---------- render ---------- */
  _render() {
    // Nav links — customisable via attribute: links='[{"label":"Shop","href":"/products"}]'
    let links = [
      { label: 'Shop', href: '/products' },
      { label: 'Collections', href: '/collections' },
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
    ];
    try {
      const attr = this.getAttribute('links');
      if (attr) links = JSON.parse(attr);
    } catch {}

    const logoText = this.getAttribute('logo') || 'Brand';
    const logoHref = this.getAttribute('logo-href') || '/';

    const navItems = links.map(l =>
      `<li><a class="nav-link" href="${l.href}">${l.label}</a></li>`
    ).join('');

    const mobileItems = links.map(l =>
      `<li><a class="mobile-link" href="${l.href}">${l.label}</a></li>`
    ).join('');

    this.shadowRoot.innerHTML = `
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

      :host {
        --hdr-bg:       #ffffff;
        --hdr-bg-scroll:#ffffffee;
        --hdr-border:   #e8e8e8;
        --hdr-text:     #111111;
        --hdr-muted:    #666666;
        --hdr-accent:   #1a1a1a;
        --hdr-badge:    #e53e3e;
        --hdr-h:        64px;
        --hdr-font:     'DM Sans', 'Helvetica Neue', sans-serif;
        display: block;
        position: sticky;
        top: 0;
        z-index: 1000;
      }

      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

      header {
        height: var(--hdr-h);
        background: var(--hdr-bg);
        border-bottom: 1px solid transparent;
        display: flex;
        align-items: center;
        padding: 0 32px;
        gap: 40px;
        transition: background 0.25s, border-color 0.25s, transform 0.3s;
        font-family: var(--hdr-font);
      }
      header.scrolled {
        background: var(--hdr-bg-scroll);
        border-color: var(--hdr-border);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      header.hide { transform: translateY(-100%); }

      /* logo */
      .logo {
        text-decoration: none;
        color: var(--hdr-text);
        font-size: 18px;
        font-weight: 600;
        letter-spacing: -0.5px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .logo-dot {
        width: 8px; height: 8px;
        background: var(--hdr-badge);
        border-radius: 50%;
        display: inline-block;
      }

      /* desktop nav */
      .desktop-nav { flex: 1; }
      .desktop-nav ul {
        list-style: none;
        display: flex;
        gap: 4px;
      }
      .nav-link {
        text-decoration: none;
        color: var(--hdr-muted);
        font-size: 14px;
        font-weight: 500;
        padding: 6px 12px;
        border-radius: 6px;
        transition: color 0.15s, background 0.15s;
        letter-spacing: 0.01em;
      }
      .nav-link:hover {
        color: var(--hdr-text);
        background: #f4f4f4;
      }

      /* actions */
      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      /* search button */
      .icon-btn {
        background: none;
        border: none;
        cursor: pointer;
        width: 36px; height: 36px;
        border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        color: var(--hdr-muted);
        transition: background 0.15s, color 0.15s;
      }
      .icon-btn:hover { background: #f4f4f4; color: var(--hdr-text); }
      .icon-btn svg { width: 18px; height: 18px; }

      /* cart button */
      .cart-btn {
        position: relative;
        background: var(--hdr-text);
        color: #fff;
        border: none;
        border-radius: 8px;
        padding: 8px 16px;
        font-size: 13px;
        font-weight: 500;
        font-family: var(--hdr-font);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: background 0.15s, transform 0.1s;
        letter-spacing: 0.01em;
      }
      .cart-btn:hover { background: #333; }
      .cart-btn:active { transform: scale(0.97); }
      .cart-btn svg { width: 16px; height: 16px; }

      .cart-badge {
        background: var(--hdr-badge);
        color: #fff;
        font-size: 10px;
        font-weight: 600;
        min-width: 18px;
        height: 18px;
        border-radius: 9px;
        display: flex; align-items: center; justify-content: center;
        padding: 0 4px;
        opacity: 0;
        transform: scale(0);
        transition: opacity 0.2s, transform 0.2s;
      }

      /* hamburger (mobile) */
      .hamburger {
        display: none;
        background: none;
        border: none;
        cursor: pointer;
        padding: 4px;
        flex-direction: column;
        gap: 5px;
        margin-left: auto;
      }
      .hamburger span {
        display: block;
        width: 22px; height: 2px;
        background: var(--hdr-text);
        border-radius: 2px;
        transition: transform 0.25s, opacity 0.25s;
        transform-origin: center;
      }
      .hamburger[aria-expanded="true"] span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
      .hamburger[aria-expanded="true"] span:nth-child(2) { opacity: 0; transform: scaleX(0); }
      .hamburger[aria-expanded="true"] span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

      /* mobile nav drawer */
      .mobile-nav {
        display: none;
        position: fixed;
        top: var(--hdr-h);
        left: 0; right: 0;
        background: #fff;
        border-bottom: 1px solid var(--hdr-border);
        padding: 16px 24px 24px;
        transform: translateY(-8px);
        opacity: 0;
        transition: transform 0.25s, opacity 0.25s;
        z-index: 999;
      }
      .mobile-nav.open { transform: translateY(0); opacity: 1; }
      .mobile-nav ul { list-style: none; }
      .mobile-link {
        display: block;
        padding: 12px 0;
        color: var(--hdr-text);
        text-decoration: none;
        font-size: 16px;
        font-weight: 500;
        border-bottom: 1px solid #f0f0f0;
        font-family: var(--hdr-font);
      }

      /* overlay */
      .overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.2);
        z-index: 998;
        opacity: 0;
        transition: opacity 0.25s;
      }
      .overlay.visible { opacity: 1; }

      /* responsive */
      @media (max-width: 768px) {
        header { padding: 0 20px; }
        .desktop-nav { display: none; }
        .hamburger { display: flex; }
        .mobile-nav { display: block; }
        .overlay { display: block; }
        .cart-btn span { display: none; }
        .cart-btn { padding: 8px 10px; }
      }
    </style>

    <header>
      <a class="logo" href="${logoHref}">
        <span class="logo-dot"></span>
        ${logoText}
      </a>

      <nav class="desktop-nav" aria-label="Main navigation">
        <ul>${navItems}</ul>
      </nav>

      <div class="actions">
        <!-- Search -->
        <button class="icon-btn" aria-label="Search" onclick="window.location.href='/search'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </button>

        <!-- Account -->
        <button class="icon-btn" aria-label="Account" onclick="window.location.href='/account'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </button>

        <!-- Cart -->
        <button class="cart-btn" aria-label="Cart" onclick="window.location.href='/cart'">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <span>Cart</span>
          <span class="cart-badge" aria-live="polite">0</span>
        </button>

        <!-- Hamburger (mobile) -->
        <button class="hamburger" aria-label="Toggle menu" aria-expanded="false" aria-controls="mobile-nav">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>

    <!-- Mobile drawer -->
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
      <ul>${mobileItems}</ul>
    </nav>

    <!-- Overlay -->
    <div class="overlay" role="presentation"></div>
    `;
  }
}

/* ─────────────────────────────────────────────
   SITE FOOTER
───────────────────────────────────────────── */
class SiteFooter extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();
  }

  _render() {
    const brand = this.getAttribute('logo') || 'Brand';
    const tagline = this.getAttribute('tagline') || 'Quality products for modern living.';

    this.shadowRoot.innerHTML = `
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

      :host {
        --ftr-bg:      #0f0f0f;
        --ftr-surface: #1a1a1a;
        --ftr-border:  #2a2a2a;
        --ftr-text:    #e5e5e5;
        --ftr-muted:   #888888;
        --ftr-accent:  #ffffff;
        --ftr-font:    'DM Sans', 'Helvetica Neue', sans-serif;
        display: block;
      }

      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

      footer {
        background: var(--ftr-bg);
        color: var(--ftr-text);
        font-family: var(--ftr-font);
        font-size: 14px;
        line-height: 1.6;
      }

      /* top strip */
      .footer-top {
        border-bottom: 1px solid var(--ftr-border);
        padding: 56px 48px 48px;
        display: grid;
        grid-template-columns: 1.6fr 1fr 1fr 1fr;
        gap: 40px;
      }

      /* brand column */
      .brand-col {}
      .brand-name {
        font-size: 20px;
        font-weight: 600;
        color: var(--ftr-accent);
        letter-spacing: -0.5px;
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 14px;
        text-decoration: none;
      }
      .brand-dot {
        width: 8px; height: 8px;
        background: #e53e3e;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
      }
      .tagline {
        color: var(--ftr-muted);
        font-size: 13px;
        line-height: 1.7;
        max-width: 240px;
        margin-bottom: 24px;
      }
      .social-row { display: flex; gap: 8px; }
      .social-btn {
        width: 34px; height: 34px;
        border: 1px solid var(--ftr-border);
        border-radius: 8px;
        background: none;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer;
        color: var(--ftr-muted);
        transition: border-color 0.15s, color 0.15s, background 0.15s;
        text-decoration: none;
      }
      .social-btn:hover { border-color: #444; color: var(--ftr-accent); background: #1e1e1e; }
      .social-btn svg { width: 15px; height: 15px; }

      /* link columns */
      .link-col {}
      .col-title {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--ftr-muted);
        margin-bottom: 16px;
      }
      .link-col ul { list-style: none; }
      .link-col li { margin-bottom: 10px; }
      .link-col a {
        color: var(--ftr-text);
        text-decoration: none;
        font-size: 14px;
        transition: color 0.15s;
        opacity: 0.75;
      }
      .link-col a:hover { color: var(--ftr-accent); opacity: 1; }

      /* newsletter */
      .newsletter {
        background: var(--ftr-surface);
        border: 1px solid var(--ftr-border);
        border-radius: 12px;
        padding: 24px;
        margin-top: 4px;
      }
      .newsletter p {
        font-size: 13px;
        color: var(--ftr-muted);
        margin-bottom: 14px;
        line-height: 1.5;
      }
      .newsletter strong { color: var(--ftr-text); display: block; margin-bottom: 6px; font-size: 14px; }
      .email-row { display: flex; gap: 6px; }
      .email-input {
        flex: 1;
        background: var(--ftr-bg);
        border: 1px solid var(--ftr-border);
        border-radius: 7px;
        padding: 9px 12px;
        font-size: 13px;
        color: var(--ftr-text);
        font-family: var(--ftr-font);
        outline: none;
        transition: border-color 0.15s;
      }
      .email-input::placeholder { color: #555; }
      .email-input:focus { border-color: #555; }
      .subscribe-btn {
        background: #fff;
        color: #111;
        border: none;
        border-radius: 7px;
        padding: 9px 16px;
        font-size: 13px;
        font-weight: 600;
        font-family: var(--ftr-font);
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s;
      }
      .subscribe-btn:hover { background: #e5e5e5; }

      /* bottom strip */
      .footer-bottom {
        padding: 20px 48px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
      }
      .copy { color: var(--ftr-muted); font-size: 13px; }
      .legal-links { display: flex; gap: 20px; }
      .legal-links a {
        color: var(--ftr-muted);
        text-decoration: none;
        font-size: 13px;
        transition: color 0.15s;
      }
      .legal-links a:hover { color: var(--ftr-text); }

      /* responsive */
      @media (max-width: 900px) {
        .footer-top { grid-template-columns: 1fr 1fr; padding: 40px 24px 32px; }
        .brand-col { grid-column: 1 / -1; }
      }
      @media (max-width: 560px) {
        .footer-top { grid-template-columns: 1fr; }
        .footer-bottom { flex-direction: column; align-items: flex-start; padding: 20px 24px; }
      }
    </style>

    <footer>
      <div class="footer-top">
        <!-- Brand column -->
        <div class="brand-col">
          <a class="brand-name" href="/">
            <span class="brand-dot"></span>
            ${brand}
          </a>
          <p class="tagline">${tagline}</p>
          <div class="social-row">
            <!-- Instagram -->
            <a class="social-btn" href="#" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <circle cx="12" cy="12" r="4"/>
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/>
              </svg>
            </a>
            <!-- X / Twitter -->
            <a class="social-btn" href="#" aria-label="X (Twitter)">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <!-- Facebook -->
            <a class="social-btn" href="#" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <!-- Pinterest -->
            <a class="social-btn" href="#" aria-label="Pinterest">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.852 0 1.265.64 1.265 1.408 0 .858-.546 2.14-.828 3.33-.236.995.499 1.806 1.476 1.806 1.771 0 3.132-1.867 3.132-4.562 0-2.387-1.715-4.057-4.163-4.057-2.836 0-4.498 2.126-4.498 4.326 0 .856.33 1.774.741 2.276a.3.3 0 0 1 .069.288c-.076.312-.244.995-.277 1.134-.044.183-.145.222-.333.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.967-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
              </svg>
            </a>
          </div>
        </div>

        <!-- Shop column -->
        <div class="link-col">
          <p class="col-title">Shop</p>
          <ul>
            <li><a href="/products">All products</a></li>
            <li><a href="/collections/new">New arrivals</a></li>
            <li><a href="/collections/sale">Sale</a></li>
            <li><a href="/collections/featured">Featured</a></li>
            <li><a href="/gift-cards">Gift cards</a></li>
          </ul>
        </div>

        <!-- Company column -->
        <div class="link-col">
          <p class="col-title">Company</p>
          <ul>
            <li><a href="/about">About us</a></li>
            <li><a href="/blog">Blog</a></li>
            <li><a href="/careers">Careers</a></li>
            <li><a href="/press">Press</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>

        <!-- Newsletter column -->
        <div class="link-col">
          <p class="col-title">Newsletter</p>
          <div class="newsletter">
            <p>
              <strong>Stay in the loop</strong>
              New products, exclusive offers, and stories worth reading.
            </p>
            <div class="email-row">
              <input class="email-input" type="email" placeholder="you@email.com" aria-label="Email address"/>
              <button class="subscribe-btn" onclick="_handleSubscribe(this)">Join</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="footer-bottom">
        <p class="copy">&copy; ${new Date().getFullYear()} ${brand}. All rights reserved.</p>
        <nav class="legal-links" aria-label="Legal links">
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms of service</a>
          <a href="/cookies">Cookie settings</a>
          <a href="/accessibility">Accessibility</a>
        </nav>
      </div>
    </footer>
    `;

    // Newsletter submit handler (scoped)
    this.shadowRoot.querySelector('.subscribe-btn')?.addEventListener('click', async (e) => {
      const input = this.shadowRoot.querySelector('.email-input');
      const email = input?.value?.trim();
      if (!email || !email.includes('@')) {
        input?.focus();
        return;
      }
      const btn = e.currentTarget;
      btn.textContent = '...';
      btn.disabled = true;
      try {
        await fetch(
          (this.getAttribute('api-base') || 'https://your-azure-api.com') + '/newsletter/subscribe',
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }
        );
      } catch {}
      btn.textContent = 'Done!';
      if (input) input.value = '';
      setTimeout(() => { btn.textContent = 'Join'; btn.disabled = false; }, 3000);
    });
  }
}

/* ─────────────────────────────────────────────
   REGISTER BOTH ELEMENTS
───────────────────────────────────────────── */
if (!customElements.get('site-header')) {
  customElements.define('site-header', SiteHeader);
}
if (!customElements.get('site-footer')) {
  customElements.define('site-footer', SiteFooter);
}
