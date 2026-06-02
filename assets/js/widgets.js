/* Funkymon — Header widgets (search, cart) + AI chat
 *
 * Injects three pieces of UI:
 *   1. Search overlay  — opens from the magnifying glass in the header
 *   2. Cart drawer     — slides in from the right, persisted in localStorage
 *   3. AI chat widget  — floating button bottom-right, keyword-based bot
 *
 * Add-to-cart buttons anywhere on the site should use:
 *   <button data-add-to-cart
 *           data-cart-id="tier-50"
 *           data-cart-title="Trainer Box €50"
 *           data-cart-price="50">Add to cart</button>
 *
 * The bot is intentionally simple — a keyword router with handwritten answers.
 * For complex questions it directs people to email Luca.
 */
(function () {

  // ===========================================================================
  // Markup templates (injected into the body)
  // ===========================================================================

  const SEARCH_OVERLAY = `
    <div class="overlay" data-widget="search" hidden role="dialog" aria-modal="true" aria-label="Search">
      <div class="overlay__backdrop" data-widget-close="search"></div>
      <div class="overlay__panel overlay__panel--search">
        <div class="search-head">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="search" class="search-input" data-search-input data-i18n-placeholder="search.placeholder" placeholder="Search products, sets, Funko characters…" autocomplete="off">
          <button type="button" class="iconbtn" data-widget-close="search" aria-label="Close">
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="search-body">
          <p class="search-section-label" data-i18n="search.shortcuts">Jump to</p>
          <ul class="search-shortcuts">
            <li><a href="pokemon-sealed.html"><span data-i18n="nav.pokemon">Pokémon</span> · <span data-i18n="nav.pokemon.sealed">Sealed</span></a></li>
            <li><a href="pokemon-singles.html"><span data-i18n="nav.pokemon">Pokémon</span> · <span data-i18n="nav.pokemon.singles">Singles</span></a></li>
            <li><a href="funko.html" data-i18n="nav.funko">Funko Pop</a></li>
            <li><a href="mystery-boxes.html" data-i18n="nav.mystery">Mystery Boxes</a></li>
            <li><a href="ai-grading.html" data-i18n="nav.grading">AI Digital Grading</a></li>
            <li><a href="sell-to-us.html" data-i18n="nav.sell">We buy from you</a></li>
          </ul>
          <p class="search-empty" data-search-empty hidden data-i18n="search.empty">No live catalog yet — we'll connect search to inventory soon.</p>
        </div>
      </div>
    </div>`;

  const CART_DRAWER = `
    <div class="overlay overlay--right" data-widget="cart" hidden role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div class="overlay__backdrop" data-widget-close="cart"></div>
      <aside class="overlay__panel overlay__panel--cart">
        <header class="drawer-head">
          <h2 class="drawer-head__title" data-i18n="cart.title">Your cart</h2>
          <button type="button" class="iconbtn" data-widget-close="cart" aria-label="Close cart">
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </header>

        <div class="drawer-body" data-cart-body>
          <div class="cart-empty" data-cart-empty>
            <div class="cart-empty__icon">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </div>
            <strong data-i18n="cart.empty.title">Your cart is empty</strong>
            <p data-i18n="cart.empty.body">Browse Pokémon, Funko, or grab a Mystery Box to get started.</p>
            <a href="mystery-boxes.html" class="btn btn--accent" data-widget-close="cart" data-i18n="cart.empty.cta">Explore Mystery Boxes</a>
          </div>
          <ul class="cart-list" data-cart-list></ul>
        </div>

        <footer class="drawer-foot" data-cart-foot hidden>
          <div class="cart-summary">
            <div class="cart-summary__row">
              <span data-i18n="cart.subtotal">Subtotal</span>
              <strong data-cart-subtotal>€0,00</strong>
            </div>
            <div class="cart-summary__row cart-summary__row--muted">
              <span data-i18n="cart.shipping-note">Free shipping over €200</span>
              <span data-cart-shipping-progress></span>
            </div>
          </div>
          <a href="cart.html" class="btn btn--accent btn--lg btn--block" data-i18n="cart.view-full">View full cart</a>
          <p class="cart-foot__note" data-i18n="cart.note">Checkout is not active yet — this is a demo store.</p>
        </footer>
      </aside>
    </div>`;

  const CHAT_WIDGET = `
    <div class="chat" data-widget-chat>
      <button type="button" class="chat__fab" data-chat-toggle aria-label="Open chat">
        <svg class="chat__fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        <span class="chat__fab-label" data-i18n="chat.fab">Ask Funkymon</span>
      </button>

      <section class="chat__panel" data-chat-panel hidden role="dialog" aria-label="Chat with Funkymon">
        <header class="chat__head">
          <div class="chat__head-avatar">F</div>
          <div class="chat__head-meta">
            <strong data-i18n="chat.title">Funkymon · AI assistant</strong>
            <span class="chat__head-status" data-i18n="chat.status">Online · Reply in seconds</span>
          </div>
          <button type="button" class="iconbtn" data-chat-toggle aria-label="Close chat">
            <svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </header>

        <div class="chat__body" data-chat-body></div>

        <div class="chat__quick" data-chat-quick></div>

        <form class="chat__form" data-chat-form>
          <input type="text" class="chat__input" data-chat-input data-i18n-placeholder="chat.placeholder" placeholder="Ask anything — shipping, AI Digital Grading, mystery boxes…" autocomplete="off">
          <button type="submit" class="chat__send" aria-label="Send">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </form>
      </section>
    </div>`;

  // ===========================================================================
  // Cart state (localStorage)
  // ===========================================================================

  const CART_KEY = 'funkymon.cart';

  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('funkymon:cart-changed'));
  }

  function addToCart(item) {
    if (!item || !item.id) return;
    const items = readCart();
    const existing = items.find(function (i) { return i.id === item.id && i.preference === item.preference; });
    if (existing) {
      existing.qty += item.qty || 1;
    } else {
      items.push({
        id: item.id,
        title: item.title || 'Item',
        price: Number(item.price) || 0,
        qty: item.qty || 1,
        preference: item.preference || null
      });
    }
    writeCart(items);
  }

  function removeFromCart(id, preference) {
    const items = readCart().filter(function (i) {
      return !(i.id === id && (i.preference || null) === (preference || null));
    });
    writeCart(items);
  }

  function updateQty(id, preference, delta) {
    const items = readCart();
    const it = items.find(function (i) {
      return i.id === id && (i.preference || null) === (preference || null);
    });
    if (!it) return;
    it.qty = Math.max(1, it.qty + delta);
    writeCart(items);
  }

  function clearCart() { writeCart([]); }

  function cartCount() {
    return readCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  function cartSubtotal() {
    return readCart().reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
  }

  function formatPrice(eur) {
    const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
    const fixed = eur.toFixed(2);
    return lang === 'nl' ? '€' + fixed.replace('.', ',') : '€' + fixed;
  }

  // ===========================================================================
  // Generic overlay open/close
  // ===========================================================================

  function openWidget(name) {
    document.querySelectorAll('[data-widget]').forEach(function (el) {
      if (el.getAttribute('data-widget') === name) {
        el.hidden = false;
        requestAnimationFrame(function () { el.classList.add('is-open'); });
        // Autofocus
        const focusTarget = el.querySelector('[data-search-input], [data-chat-input]');
        if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 50);
      }
    });
    document.body.classList.add('has-widget-open');
  }

  function closeWidget(name) {
    document.querySelectorAll('[data-widget]').forEach(function (el) {
      if (el.getAttribute('data-widget') === name) {
        el.classList.remove('is-open');
        setTimeout(function () { el.hidden = true; }, 220);
      }
    });
    if (!document.querySelector('[data-widget]:not([hidden])')) {
      document.body.classList.remove('has-widget-open');
    }
  }

  // ===========================================================================
  // Cart rendering
  // ===========================================================================

  function renderCart() {
    const items = readCart();
    const empty = document.querySelector('[data-cart-empty]');
    const list = document.querySelector('[data-cart-list]');
    const foot = document.querySelector('[data-cart-foot]');
    if (!list || !empty || !foot) return;

    if (items.length === 0) {
      empty.hidden = false;
      list.hidden = true;
      list.innerHTML = '';
      foot.hidden = true;
    } else {
      empty.hidden = true;
      list.hidden = false;
      list.innerHTML = items.map(function (i) {
        const lineTotal = formatPrice(i.price * i.qty);
        const prefLabel = i.preference ? ' · ' + prefLabelFor(i.preference) : '';
        return [
          '<li class="cart-item" data-cart-line>',
            '<div class="cart-item__thumb"><span>',
              i.title.charAt(0),
            '</span></div>',
            '<div class="cart-item__body">',
              '<p class="cart-item__title">', escape(i.title), prefLabel, '</p>',
              '<div class="cart-item__qty">',
                '<button type="button" data-cart-qty="-1" data-cart-line-id="', i.id, '" data-cart-line-pref="', i.preference || '', '" aria-label="Decrease">−</button>',
                '<span>', i.qty, '</span>',
                '<button type="button" data-cart-qty="1" data-cart-line-id="', i.id, '" data-cart-line-pref="', i.preference || '', '" aria-label="Increase">+</button>',
                '<button type="button" class="cart-item__remove" data-cart-remove data-cart-line-id="', i.id, '" data-cart-line-pref="', i.preference || '', '" aria-label="Remove">×</button>',
              '</div>',
            '</div>',
            '<div class="cart-item__price">', lineTotal, '</div>',
          '</li>'
        ].join('');
      }).join('');
      foot.hidden = false;

      const subtotal = cartSubtotal();
      const subEl = document.querySelector('[data-cart-subtotal]');
      if (subEl) subEl.textContent = formatPrice(subtotal);

      const progressEl = document.querySelector('[data-cart-shipping-progress]');
      if (progressEl) {
        const remaining = Math.max(0, 200 - subtotal);
        const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
        if (remaining <= 0) {
          progressEl.textContent = lang === 'nl' ? '✓ gratis verzending' : '✓ free shipping';
        } else {
          progressEl.textContent = (lang === 'nl' ? 'Nog ' : '') + formatPrice(remaining) + (lang === 'nl' ? '' : ' to go');
        }
      }
    }

    // Update counter pill on cart icon
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = cartCount();
      el.classList.toggle('iconbtn__count--zero', cartCount() === 0);
    });
  }

  function prefLabelFor(pref) {
    const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
    const map = {
      pokemon: { en: 'Pokémon', nl: 'Pokémon' },
      funko:   { en: 'Funko Pops', nl: 'Funko Pops' },
      mix:     { en: 'Surprise me', nl: 'Verras me' }
    };
    return (map[pref] && map[pref][lang]) || pref;
  }

  function escape(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }

  // ===========================================================================
  // Chat bot
  // ===========================================================================

  const CHAT_KEY = 'funkymon.chat';

  // Knowledge base — keyword groups → answers in EN + NL.
  // First match wins; order matters (most specific first).
  const KB = [
    {
      keys: ['hi', 'hello', 'hey', 'yo', 'hoi', 'hallo', 'hai'],
      en: "Hey! 👋 I'm the Funkymon assistant. Ask me about shipping, returns, AI Digital Grading, mystery boxes, or buying/selling.",
      nl: "Hoi! 👋 Ik ben de Funkymon-assistent. Vraag me over verzending, retour, AI Digital Grading, mystery boxes of kopen/verkopen."
    },
    {
      keys: ['thank', 'thanks', 'dank', 'bedankt', 'merci'],
      en: "You're welcome! Anything else I can help with?",
      nl: "Graag gedaan! Kan ik je nog ergens mee helpen?"
    },
    {
      keys: ['bye', 'goodbye', 'doei', 'tot ziens', 'doeg'],
      en: "See you next pull 👋",
      nl: "Tot de volgende pull 👋"
    },
    {
      keys: ['shipping', 'verzend', 'verzending', 'verzendkost', 'shipping cost'],
      en: "Shipping in the Netherlands is free over €200. Orders placed before 16:00 on a weekday ship the same day. International rates are calculated at checkout.",
      nl: "Verzending binnen Nederland is gratis vanaf €200. Voor 16:00 op werkdagen besteld is dezelfde dag verzonden. Internationale tarieven worden bij checkout berekend."
    },
    {
      keys: ['return', 'refund', 'retour', 'terugsturen', 'terugbetal'],
      en: "You have 14 days to return unopened products. We refund within 5 working days of receiving the return.",
      nl: "Je hebt 14 dagen om ongeopende producten te retourneren. We vergoeden binnen 5 werkdagen na ontvangst."
    },
    {
      keys: ['authentic', 'fake', 'real', 'origineel', 'echt'],
      en: "Everything we sell is sourced through official distribution and hand-checked before shipping. If anything is ever off, we make it right.",
      nl: "Alles wat we verkopen komt uit officiële distributie en wordt met de hand gecontroleerd voor verzending. Klopt er iets niet? Dan lossen we het op."
    },
    {
      keys: ['grading', 'grade', 'psa', 'cgc', 'tag'],
      en: "Our AI Digital Grading tool estimates a card's grade from front + back photos (centering, surface, corners, edges). It's €9.99/month, or free for 30 days if you spend €100+ in a month. Owners get it for life.",
      nl: "Onze AI Digital Grading-tool schat de grade van een kaart in via foto's voor + achter (centering, surface, corners, edges). Het kost €9,99/maand, of gratis 30 dagen als je €100+ in een maand besteedt. Eigenaren krijgen het levenslang gratis."
    },
    {
      keys: ['mystery', 'box', 'boxes'],
      en: "We have hand-curated Mystery Boxes from €25 to €1000. Pick your tier and your preference (Pokémon / Funko Pops / Surprise me). The €1000 Champion Box includes lifetime free AI Digital Grading.",
      nl: "Onze hand-curated Mystery Boxes lopen van €25 tot €1000. Kies je tier en je voorkeur (Pokémon / Funko Pops / Verras me). De €1000 Champion Box bevat levenslang gratis AI Digital Grading."
    },
    {
      keys: ['sell', 'verkoop', 'verkopen', 'buyback', 'we buy', 'kopen jullie', 'opkopen'],
      en: "Yes! Upload front + back photos of what you want to sell. Within 24 hours you get an indicative offer at about 70% of TCGplayer NM price. Ship it in and we confirm the exact amount after inspection.",
      nl: "Jazeker! Upload foto's van voor- en achterkant van wat je wilt verkopen. Binnen 24 uur krijg je een indicatief bod op ongeveer 70% van de TCGplayer NM-prijs. Stuur het in en we bevestigen het exacte bedrag na inspectie."
    },
    {
      keys: ['payment', 'pay', 'betaal', 'ideal', 'klarna', 'paypal'],
      en: "We accept iDEAL, Bancontact, VISA, Mastercard, PayPal, Klarna and Apple Pay. Checkout isn't live yet on this demo store.",
      nl: "We accepteren iDEAL, Bancontact, VISA, Mastercard, PayPal, Klarna en Apple Pay. Checkout is op deze demo-shop nog niet live."
    },
    {
      keys: ['account', 'login', 'sign up', 'register', 'inloggen', 'aanmaken'],
      en: "You can create an account or sign in via the account icon at the top right. Accounts give you order history, wishlist, AI Digital Grading access and progress toward the free trial.",
      nl: "Via het account-icoon rechtsboven kun je een account aanmaken of inloggen. Een account geeft je bestelgeschiedenis, verlanglijst, AI Digital Grading-toegang en voortgang richting de gratis trial."
    },
    {
      keys: ['contact', 'mail', 'email', 'reach', 'luca'],
      en: "Luca van Merksteijn is the founder. You can email him directly at Luca@van-merksteijn.com — he replies fast.",
      nl: "Luca van Merksteijn is de oprichter. Mail hem direct op Luca@van-merksteijn.com — hij reageert snel."
    },
    {
      keys: ['hours', 'open', 'closed', 'when', 'openingstijden'],
      en: "Funkymon is online 24/7. Orders before 16:00 on weekdays ship the same day; later orders go out the next working day.",
      nl: "Funkymon is 24/7 online. Bestellingen voor 16:00 op werkdagen gaan dezelfde dag mee; latere bestellingen volgen de eerstvolgende werkdag."
    },
    {
      keys: ['funko', 'pop'],
      en: "Funko Pop! figures (Marvel, DC, Anime, gaming, exclusives) live in the Funko Pop section. Mint boxes preferred — and if a box has a knock, you'll know before you check out.",
      nl: "Funko Pop! figuren (Marvel, DC, Anime, gaming, exclusives) vind je in de Funko Pop-sectie. Mint dozen waar mogelijk — heeft een doos een deuk, dan zie je dat vóór checkout."
    },
    {
      keys: ['pokemon', 'pokémon', 'card', 'cards', 'kaart', 'kaarten', 'booster', 'sealed', 'singles'],
      en: "Pokémon lives in two sections: Sealed (booster boxes, ETBs, bundles) and Singles (holos, V/VMAX/ex, alt-art, promos). Pick from the Pokémon menu in the header.",
      nl: "Pokémon zit in twee secties: Sealed (booster boxes, ETB's, bundles) en Singles (holos, V/VMAX/ex, alt-art, promo's). Kies via het Pokémon-menu in de header."
    }
  ];

  const FALLBACK = {
    en: "I'm just a small bot, so for the tricky questions Luca is your best bet — email him at Luca@van-merksteijn.com. Or try a different phrasing and I'll do my best.",
    nl: "Ik ben maar een klein botje, dus voor lastige vragen kun je Luca het beste mailen op Luca@van-merksteijn.com. Of formuleer je vraag anders, dan probeer ik het opnieuw."
  };

  function botAnswer(text) {
    const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
    const t = (text || '').toLowerCase();
    for (let i = 0; i < KB.length; i++) {
      const entry = KB[i];
      for (let j = 0; j < entry.keys.length; j++) {
        if (t.indexOf(entry.keys[j]) !== -1) return entry[lang] || entry.en;
      }
    }
    return FALLBACK[lang] || FALLBACK.en;
  }

  function readChat() {
    try {
      const raw = sessionStorage.getItem(CHAT_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function writeChat(history) {
    sessionStorage.setItem(CHAT_KEY, JSON.stringify(history.slice(-40)));
  }

  function renderChat() {
    const body = document.querySelector('[data-chat-body]');
    if (!body) return;
    const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
    const greeting = lang === 'nl'
      ? "Hoi! 👋 Ik ben de Funkymon-assistent. Vraag me over verzending, retour, AI Digital Grading, mystery boxes of kopen/verkopen."
      : "Hey! 👋 I'm the Funkymon assistant. Ask me about shipping, returns, AI Digital Grading, mystery boxes, or buying/selling.";

    const history = readChat();
    const messages = history.length > 0 ? history : [{ role: 'bot', text: greeting }];

    body.innerHTML = messages.map(function (m) {
      return [
        '<div class="chat-msg chat-msg--', m.role, '">',
          '<div class="chat-msg__bubble">', escape(m.text), '</div>',
        '</div>'
      ].join('');
    }).join('');

    body.scrollTop = body.scrollHeight;

    // Refresh quick replies
    const quick = document.querySelector('[data-chat-quick]');
    if (quick) {
      const suggestions = lang === 'nl'
        ? ['Verzending?', 'Hoe werkt AI Digital Grading?', 'Wat zit er in Mystery Boxes?', 'Hoe verkoop ik aan jullie?']
        : ['Shipping?', 'How does AI Digital Grading work?', 'What\'s in Mystery Boxes?', 'How do I sell to you?'];
      quick.innerHTML = suggestions.map(function (s) {
        return '<button type="button" class="chat-quick" data-chat-suggest="' + escape(s) + '">' + escape(s) + '</button>';
      }).join('');
    }
  }

  function sendUserMessage(text) {
    text = (text || '').trim();
    if (!text) return;
    const history = readChat();
    if (history.length === 0) {
      const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
      const greeting = lang === 'nl'
        ? "Hoi! 👋 Ik ben de Funkymon-assistent. Vraag me over verzending, retour, AI Digital Grading, mystery boxes of kopen/verkopen."
        : "Hey! 👋 I'm the Funkymon assistant. Ask me about shipping, returns, AI Digital Grading, mystery boxes, or buying/selling.";
      history.push({ role: 'bot', text: greeting });
    }
    history.push({ role: 'user', text: text });
    writeChat(history);
    renderChat();
    showTyping();
    setTimeout(function () {
      const answer = botAnswer(text);
      const h = readChat();
      h.push({ role: 'bot', text: answer });
      writeChat(h);
      hideTyping();
      renderChat();
    }, 600 + Math.random() * 600);
  }

  function showTyping() {
    const body = document.querySelector('[data-chat-body]');
    if (!body) return;
    const existing = body.querySelector('.chat-msg--typing');
    if (existing) return;
    const dot = document.createElement('div');
    dot.className = 'chat-msg chat-msg--bot chat-msg--typing';
    dot.innerHTML = '<div class="chat-msg__bubble"><span class="chat-typing"><i></i><i></i><i></i></span></div>';
    body.appendChild(dot);
    body.scrollTop = body.scrollHeight;
  }
  function hideTyping() {
    const body = document.querySelector('[data-chat-body]');
    if (!body) return;
    const dot = body.querySelector('.chat-msg--typing');
    if (dot) dot.remove();
  }

  // ===========================================================================
  // Init: inject markup + wire events
  // ===========================================================================

  function init() {
    if (!document.body) return;
    if (document.querySelector('[data-widget="cart"]')) return; // already injected

    document.body.insertAdjacentHTML('beforeend', SEARCH_OVERLAY + CART_DRAWER + CHAT_WIDGET);

    // Initial render
    renderCart();
    renderChat();

    // === Open/close widgets ===
    document.addEventListener('click', function (e) {
      const toggle = e.target.closest('[data-widget-toggle]');
      if (toggle) {
        const name = toggle.getAttribute('data-widget-toggle');
        const panel = document.querySelector('[data-widget="' + name + '"]');
        if (panel && !panel.hidden && panel.classList.contains('is-open')) {
          closeWidget(name);
        } else {
          openWidget(name);
        }
        return;
      }
      const close = e.target.closest('[data-widget-close]');
      if (close) {
        const name = close.getAttribute('data-widget-close');
        closeWidget(name);
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('[data-widget]').forEach(function (p) {
          if (!p.hidden) closeWidget(p.getAttribute('data-widget'));
        });
        // Also close chat panel if open
        const chatPanel = document.querySelector('[data-chat-panel]');
        if (chatPanel && !chatPanel.hidden) closeChat();
      }
    });

    // === Search interactions ===
    const searchInput = document.querySelector('[data-search-input]');
    const searchEmpty = document.querySelector('[data-search-empty]');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const hasText = searchInput.value.trim().length > 0;
        if (searchEmpty) searchEmpty.hidden = !hasText;
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          // Future: route to search results page. For now: do nothing extra,
          // the empty-state message already shows.
        }
      });
    }
    document.addEventListener('click', function (e) {
      const chip = e.target.closest('[data-search-suggest]');
      if (chip && searchInput) {
        searchInput.value = chip.getAttribute('data-search-suggest');
        searchInput.dispatchEvent(new Event('input'));
        searchInput.focus();
      }
    });

    // === Add to cart ===
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-add-to-cart]');
      if (!btn) return;
      e.preventDefault();
      const id = btn.getAttribute('data-cart-id');
      const title = btn.getAttribute('data-cart-title') || 'Item';
      const price = parseFloat(btn.getAttribute('data-cart-price')) || 0;
      // Preference: look for an active chip in the same tier card
      let preference = null;
      const tierCard = btn.closest('[data-mystery-tier]');
      if (tierCard) {
        const active = tierCard.querySelector('.chip-sm.is-active');
        if (active) preference = active.getAttribute('data-pref');
      }
      addToCart({ id: id, title: title, price: price, qty: 1, preference: preference });
      // Visual feedback on the button
      const orig = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = (window.FunkymonI18n && window.FunkymonI18n.getLang() === 'nl') ? '✓ Toegevoegd' : '✓ Added';
      setTimeout(function () {
        btn.classList.remove('is-added');
        if (window.FunkymonI18n) window.FunkymonI18n.setLang(window.FunkymonI18n.getLang());
        else btn.textContent = orig;
      }, 1200);
      openWidget('cart');
    });

    // Cart line interactions
    document.addEventListener('click', function (e) {
      const qty = e.target.closest('[data-cart-qty]');
      if (qty) {
        const id = qty.getAttribute('data-cart-line-id');
        const pref = qty.getAttribute('data-cart-line-pref') || null;
        const delta = parseInt(qty.getAttribute('data-cart-qty'), 10);
        updateQty(id, pref, delta);
        return;
      }
      const remove = e.target.closest('[data-cart-remove]');
      if (remove) {
        const id = remove.getAttribute('data-cart-line-id');
        const pref = remove.getAttribute('data-cart-line-pref') || null;
        removeFromCart(id, pref);
        return;
      }
      const checkout = e.target.closest('[data-cart-checkout]');
      if (checkout) {
        const lang = (window.FunkymonI18n && window.FunkymonI18n.getLang()) || 'en';
        alert(lang === 'nl'
          ? 'Checkout is nog niet actief — dit is een demo. Vragen? Open de chat rechtsonder.'
          : 'Checkout isn\'t active yet — this is a demo. Questions? Open the chat in the bottom right.');
      }
    });

    window.addEventListener('funkymon:cart-changed', renderCart);

    // === Chat interactions ===
    function openChat() {
      const panel = document.querySelector('[data-chat-panel]');
      if (!panel) return;
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add('is-open'); });
      const input = document.querySelector('[data-chat-input]');
      if (input) setTimeout(function () { input.focus(); }, 80);
      renderChat();
      if (window.FunkymonI18n) window.FunkymonI18n.setLang(window.FunkymonI18n.getLang());
    }
    function closeChat() {
      const panel = document.querySelector('[data-chat-panel]');
      if (!panel) return;
      panel.classList.remove('is-open');
      setTimeout(function () { panel.hidden = true; }, 220);
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-chat-toggle]')) {
        const panel = document.querySelector('[data-chat-panel]');
        if (panel && !panel.hidden) closeChat();
        else openChat();
        return;
      }
      const suggest = e.target.closest('[data-chat-suggest]');
      if (suggest) {
        sendUserMessage(suggest.getAttribute('data-chat-suggest'));
      }
    });
    const chatForm = document.querySelector('[data-chat-form]');
    const chatInput = document.querySelector('[data-chat-input]');
    if (chatForm && chatInput) {
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const text = chatInput.value;
        chatInput.value = '';
        sendUserMessage(text);
      });
    }

    // Re-run i18n once the widgets are in the DOM
    if (window.FunkymonI18n) window.FunkymonI18n.setLang(window.FunkymonI18n.getLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.FunkymonCart = {
    add: addToCart,
    remove: removeFromCart,
    clear: clearCart,
    count: cartCount,
    items: readCart,
    open: function () { openWidget('cart'); },
    close: function () { closeWidget('cart'); }
  };
  window.FunkymonChat = {
    open: function () { const p = document.querySelector('[data-chat-panel]'); if (p) { p.hidden = false; requestAnimationFrame(function(){p.classList.add('is-open');}); } },
    ask: function (text) { sendUserMessage(text); }
  };
})();
