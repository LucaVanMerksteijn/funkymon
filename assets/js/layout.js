/* Funkymon — Shared layout (announce bar, header with dropdown nav, footer)
 *
 * Each page must include:
 *   <link rel="stylesheet" href="assets/css/funkymon.css">
 *   <script src="assets/js/layout.js" defer></script>
 *   <script src="assets/js/auth.js" defer></script>
 *   <script src="assets/js/i18n.js" defer></script>
 *
 * Then place `<div data-funkymon-shell></div>` where the layout should mount.
 * Optionally set <body data-page="<name>"> to highlight the active nav item.
 */
(function () {
  const ANNOUNCE = `
    <div class="announcement">
      <div class="container announcement__inner">
        <span class="announcement__item" data-i18n="announce.shipping">⚡ Order before 4 PM = shipped today</span>
        <span class="announcement__item" data-i18n="announce.freeShipping">🚚 Free shipping over €50</span>
        <span class="announcement__item" data-i18n="announce.authenticity">🛡️ 100% authenticity guarantee</span>
      </div>
    </div>`;

  const HEADER = `
    <header class="header">
      <div class="container header__inner">

        <button type="button" class="langswitch" data-lang-switch aria-label="Switch language">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
          </svg>
          <span class="langswitch__code" data-lang-code>NL</span>
        </button>

        <a href="index.html" class="logo" aria-label="Funkymon"><img src="public/logo/funkymon-logo.png" alt="Funkymon"></a>

        <nav class="nav">
          <a href="index.html" data-page-link="home" data-i18n="nav.home">Home</a>

          <div class="nav__group">
            <button type="button" class="nav__trigger" data-page-link="pokemon" aria-haspopup="true" aria-expanded="false">
              <span data-i18n="nav.pokemon">Pokémon</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="nav__menu" role="menu">
              <a href="pokemon-sealed.html" data-i18n="nav.pokemon.sealed">Sealed</a>
              <a href="pokemon-singles.html" data-i18n="nav.pokemon.singles">Singles</a>
            </div>
          </div>

          <a href="funko.html" data-page-link="funko" data-i18n="nav.funko">Funko Pop</a>
          <a href="mystery-boxes.html" data-page-link="mystery" data-i18n="nav.mystery">Mystery Boxes</a>
          <a href="sell-to-us.html" data-page-link="sell" data-i18n="nav.sell">We buy from you</a>
          <a href="ai-grading.html" data-page-link="grading" data-i18n="nav.grading">AI Grading</a>
          <a href="blog.html" data-page-link="blog" data-i18n="nav.blog">Blog</a>
        </nav>

        <div class="header__actions">
          <button type="button" class="iconbtn" data-widget-toggle="search" data-i18n-aria="header.search" aria-label="Search">
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
          <a href="account.html" class="iconbtn iconbtn--account" data-i18n-aria="header.account" aria-label="Account" data-auth-link>
            <span class="iconbtn__avatar" data-auth-avatar hidden></span>
            <svg class="ic" data-auth-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </a>
          <a href="cart.html" class="iconbtn" data-page-link="cart" data-i18n-aria="header.cart" aria-label="Cart">
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="iconbtn__count" data-cart-count>0</span>
          </a>
        </div>

      </div>
    </header>`;

  const FOOTER = `
    <footer class="footer">
      <div class="container">
        <div class="footer__top">
          <div class="footer__brand">
            <a href="index.html" class="logo" aria-label="Funkymon"><img src="public/logo/funkymon-logo.png" alt="Funkymon" style="height:64px; filter: drop-shadow(0 2px 0 rgba(0,0,0,.1));"></a>
            <p style="margin-top:1rem;" data-i18n="footer.brand">The home base for Pokémon cards, booster boxes and Funko Pops. Packed with love and shipped lightning-fast.</p>
            <div class="footer__social">
              <a href="#" aria-label="Instagram"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>
              <a href="#" aria-label="TikTok"><svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M19.5 7.5a5.5 5.5 0 0 1-3.7-1.4 5.5 5.5 0 0 1-1.7-3.6h-3.4v12.6a2.6 2.6 0 1 1-1.8-2.5V9.4a5.9 5.9 0 1 0 5.2 5.9V9.7a8.7 8.7 0 0 0 5.4 1.9V8.2c-.1 0 0-.7 0-.7Z"/></svg></a>
              <a href="#" aria-label="Facebook"><svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H8v-2.9h2.4V9.4c0-2.4 1.4-3.7 3.6-3.7 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.5.7-1.5 1.5v1.8h2.6l-.4 2.9h-2.2v7A10 10 0 0 0 22 12Z"/></svg></a>
            </div>
          </div>
          <div>
            <h3 data-i18n="footer.shop">Shop</h3>
            <ul class="footer__list">
              <li><a href="pokemon-sealed.html" data-i18n="footer.shop.sealed">Pokémon Sealed</a></li>
              <li><a href="pokemon-singles.html" data-i18n="footer.shop.singles">Pokémon Singles</a></li>
              <li><a href="funko.html" data-i18n="footer.shop.funko">Funko Pop</a></li>
              <li><a href="mystery-boxes.html" data-i18n="footer.shop.mystery">Mystery Boxes</a></li>
            </ul>
          </div>
          <div>
            <h3 data-i18n="footer.service">Customer service</h3>
            <ul class="footer__list">
              <li><a href="sell-to-us.html" data-i18n="footer.service.sell">We buy from you</a></li>
              <li><a href="ai-grading.html" data-i18n="footer.service.grading">AI Grading</a></li>
              <li><a href="#" data-i18n="footer.service.contact">Contact</a></li>
              <li><a href="#" data-i18n="footer.service.shipping">Shipping</a></li>
              <li><a href="#" data-i18n="footer.service.returns">Returns</a></li>
              <li><a href="#" data-i18n="footer.service.faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h3 data-i18n="footer.company">Company</h3>
            <ul class="footer__list">
              <li><a href="blog.html" data-i18n="footer.company.about">About Funkymon</a></li>
              <li><a href="blog.html" data-i18n="footer.company.blog">Blog</a></li>
              <li><a href="#" data-i18n="footer.company.terms">Terms & Conditions</a></li>
              <li><a href="#" data-i18n="footer.company.privacy">Privacy Policy</a></li>
              <li><a href="#" data-i18n="footer.company.cookies">Cookie Policy</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__bottom">
          <p data-i18n="footer.copy">© 2026 Funkymon · CoC: 00000000 · VAT: NL000000000B01</p>
          <ul class="footer__pay">
            <li>iDEAL</li><li>Bancontact</li><li>VISA</li><li>Mastercard</li><li>PayPal</li><li>Klarna</li><li>Apple Pay</li>
          </ul>
        </div>
      </div>
    </footer>`;

  function init() {
    document.querySelectorAll('[data-funkymon-shell]').forEach(function (el) {
      // Announce + header go before the shell marker (top of body).
      el.insertAdjacentHTML('beforebegin', ANNOUNCE + HEADER);
    });
    // Footer is always appended at the very end of <body>, so it lands
    // after the page's main content regardless of where the shell marker sits.
    if (!document.querySelector('.footer')) {
      document.body.insertAdjacentHTML('beforeend', FOOTER);
    }

    // Highlight active nav based on body[data-page]
    const page = document.body && document.body.getAttribute('data-page');
    if (page) {
      document.querySelectorAll('[data-page-link="' + page + '"]').forEach(function (a) {
        a.classList.add('is-active');
      });
    }

    // Nav dropdown — open/close
    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('.nav__trigger');
      if (trigger) {
        const group = trigger.closest('.nav__group');
        const open = group.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        // Close other open groups
        document.querySelectorAll('.nav__group.is-open').forEach(function (g) {
          if (g !== group) { g.classList.remove('is-open'); }
        });
        return;
      }
      // Click outside closes
      document.querySelectorAll('.nav__group.is-open').forEach(function (g) {
        if (!g.contains(e.target)) {
          g.classList.remove('is-open');
          const tr = g.querySelector('.nav__trigger');
          if (tr) tr.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Esc closes
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.nav__group.is-open').forEach(function (g) {
          g.classList.remove('is-open');
          const tr = g.querySelector('.nav__trigger');
          if (tr) tr.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // Auth state in header
    refreshAuthUI();
    window.addEventListener('funkymon:auth-changed', refreshAuthUI);

    // Load widgets (search overlay, cart drawer, AI chat) once.
    if (!document.querySelector('script[data-funkymon-widgets]')) {
      const s = document.createElement('script');
      s.src = 'assets/js/widgets.js';
      s.defer = true;
      s.setAttribute('data-funkymon-widgets', '');
      document.head.appendChild(s);
    }
  }

  function refreshAuthUI() {
    const auth = window.FunkymonAuth;
    if (!auth) return;
    const user = auth.getUser();
    document.querySelectorAll('[data-auth-link]').forEach(function (link) {
      const avatar = link.querySelector('[data-auth-avatar]');
      const icon = link.querySelector('[data-auth-icon]');
      if (user) {
        const initials = (user.name || user.email || '?').trim().slice(0, 2).toUpperCase();
        if (avatar) {
          avatar.textContent = initials;
          avatar.hidden = false;
          avatar.classList.toggle('iconbtn__avatar--owner', !!user.isOwner);
        }
        if (icon) icon.style.display = 'none';
        link.setAttribute('title', user.email);
      } else {
        if (avatar) { avatar.textContent = ''; avatar.hidden = true; }
        if (icon) icon.style.display = '';
        link.removeAttribute('title');
      }
    });
  }

  // Defer scripts execute after DOM parsed but before DOMContentLoaded handlers
  // run in registration order — so this fires before i18n's DOMContentLoaded.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.FunkymonLayout = { refreshAuthUI: refreshAuthUI };
})();
