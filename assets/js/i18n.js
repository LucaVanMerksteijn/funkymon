/* Funkymon — Lightweight i18n
 * Default: English. Toggle to Dutch via top-left button.
 * Persists choice in localStorage.
 *
 * Mark translatable text with:
 *   <element data-i18n="key.path">English fallback</element>
 *   <input data-i18n-placeholder="key.path" placeholder="English fallback">
 *   <element data-i18n-html="key.path">HTML fallback</element>
 */
(function () {
  const STORAGE_KEY = 'funkymon.lang';
  const SUPPORTED = ['en', 'nl'];
  const DEFAULT_LANG = 'en';

  const dict = {
    // Top-of-page announcement
    'announce.shipping':     { en: '⚡ Order before 4 PM = shipped today',     nl: '⚡ Voor 16:00 besteld = vandaag verzonden' },
    'announce.freeShipping': { en: '🚚 Free shipping over €200',               nl: '🚚 Gratis verzending vanaf €200' },
    'announce.authenticity': { en: '🛡️ 100% authenticity guarantee',          nl: '🛡️ 100% authenticiteitsgarantie' },

    // Header / nav
    'nav.home':      { en: 'Home',        nl: 'Home' },
    'nav.pokemon':   { en: 'Pokémon',     nl: 'Pokémon' },
    'nav.funko':     { en: 'Funko Pop',   nl: 'Funko Pop' },
    'nav.mystery':   { en: 'Mystery Box', nl: 'Mystery Box' },
    'nav.sale':      { en: 'Sale',        nl: 'Sale' },
    'nav.blog':      { en: 'Blog',        nl: 'Blog' },
    'header.search': { en: 'Search',      nl: 'Zoeken' },
    'header.account':{ en: 'Account',     nl: 'Account' },
    'header.cart':   { en: 'Cart',        nl: 'Winkelwagen' },

    // Hero
    'hero.eyebrow':    { en: '⭐ New at Funkymon!',                        nl: '⭐ Nieuw bij Funkymon!' },
    'hero.title.html': { en: 'For collectors who want <span class="highlight">more</span>.',
                         nl: 'Voor verzamelaars die <span class="highlight">méér</span> willen.' },
    'hero.sub':        { en: 'Pokémon booster boxes, mint-condition singles, and Funko Pop exclusives. Lightning-fast shipping from the Netherlands — packed with love.',
                         nl: 'Pokémon booster boxes, mint-condition singles en Funko Pop exclusives. Razendsnel verzonden vanuit Nederland — met liefde verpakt.' },
    'hero.cta.shop':       { en: 'Shop Pokémon →',     nl: 'Shop Pokémon →' },
    'hero.cta.funko':      { en: 'Shop Funko Pop',      nl: 'Shop Funko Pop' },
    'hero.trust.html':     { en: '<strong> 4.9</strong> · 200+ reviews',
                             nl: '<strong> 4,9</strong> · meer dan 200 reviews' },
    'hero.chip.shipping':  { en: 'Ships today',         nl: 'Vandaag verzonden' },
    'hero.chip.auth':      { en: '100% authentic',      nl: '100% authentiek' },
    'hero.chip.rating':    { en: '4.9 ★ rating',        nl: '4,9 ★ beoordeling' },

    // USPs
    'usp.shipping.title':   { en: 'Fast shipping',          nl: 'Snelle verzending' },
    'usp.shipping.sub':     { en: 'Before 4 PM = today',    nl: 'Voor 16:00 = vandaag' },
    'usp.authentic.title':  { en: '100% authentic',         nl: '100% authentiek' },
    'usp.authentic.sub':    { en: 'Official distributors',  nl: 'Officiële distributeurs' },
    'usp.rating.title':     { en: '4.9 ⭐ customer rating', nl: '4,9 ⭐ klantbeoordeling' },
    'usp.rating.sub':       { en: '200+ reviews',           nl: '200+ reviews' },
    'usp.returns.title':    { en: '14-day returns',         nl: '14 dagen retour' },
    'usp.returns.sub':      { en: 'No hassle',              nl: 'Geen gedoe' },
    'usp.support.title':    { en: 'Friendly support',       nl: 'Vriendelijke support' },
    'usp.support.sub':      { en: 'Reply in hours, not days', nl: 'Antwoord in uren, geen dagen' },

    // Categories
    'cats.eyebrow': { en: 'Quick links',         nl: 'Snel naar je favoriet' },
    'cats.title':   { en: 'Shop by category',    nl: 'Shop op categorie' },
    'cats.all':     { en: 'All categories →',    nl: 'Alle categorieën →' },
    'cat.sealed.count':   { en: '240+ products',           nl: '240+ producten' },
    'cat.sealed.title':   { en: 'Pokémon Sealed',          nl: 'Pokémon Sealed' },
    'cat.sealed.cta':     { en: 'Booster Boxes & ETB →',   nl: 'Booster Boxes & ETB →' },
    'cat.singles.count':  { en: '1,200+ cards',            nl: '1.200+ kaarten' },
    'cat.singles.title':  { en: 'Pokémon Singles',         nl: 'Pokémon Singles' },
    'cat.singles.cta':    { en: 'Holos, Alt Art, Promo →', nl: 'Holo\'s, Alt Art, Promo →' },
    'cat.funko.count':    { en: '320+ Pops',               nl: '320+ Pops' },
    'cat.funko.title':    { en: 'Funko Pop',               nl: 'Funko Pop' },
    'cat.funko.cta':      { en: 'Marvel · DC · Anime →',   nl: 'Marvel · DC · Anime →' },
    'cat.mystery.count':  { en: '€25 — €1000',             nl: '€25 — €1000' },
    'cat.mystery.title':  { en: 'Mystery Boxes',           nl: 'Mystery Boxes' },
    'cat.mystery.cta':    { en: 'Surprise yourself →',     nl: 'Verras jezelf →' },

    // Spotlight
    'spotlight.title': { en: 'Mystery Box: 100% chance of something awesome',
                         nl: 'Mystery Box: 100% kans op iets gaafs' },
    'spotlight.body':  { en: 'Our hand-curated mystery boxes mix sealed product, sought-after singles, and the occasional collector grail. Every box is packed personally by the Funkymon team.',
                         nl: 'Onze handmatig samengestelde mystery boxes bevatten een mix van sealed product, gewilde singles en af en toe een collector grail. Elke box wordt persoonlijk samengesteld door het Funkymon-team.' },
    'spotlight.cta':   { en: 'Discover the boxes →', nl: 'Ontdek de boxes →' },

    // Reviews
    'reviews.eyebrow':  { en: 'What customers say',                   nl: 'Wat klanten zeggen' },
    'reviews.title':    { en: 'Funkymon = trust',                     nl: 'Funkymon = vertrouwen' },
    'reviews.summary':  { en: '⭐ 4.9 across 200+ reviews',           nl: '⭐ 4,9 op meer dan 200 reviews' },
    'reviews.verified': { en: '✓ Verified',                           nl: '✓ Geverifieerd' },
    'review.1.body':    { en: '"Lightning-fast shipping, perfectly packaged, and my Charizard arrived in mint condition. Funkymon is my new go-to for Pokémon."',
                          nl: '"Razendsnel verzonden, perfect verpakt en mijn Charizard kwam in mint condition aan. Funkymon is mijn nieuwe vaste plek voor Pokémon."' },
    'review.1.loc':     { en: 'Utrecht · 2 weeks ago',                nl: 'Utrecht · 2 weken geleden' },
    'review.2.body':    { en: '"Finally a shop that takes Pokémon as seriously as I do. The per-card photos show exactly what you get."',
                          nl: '"Eindelijk een shop die net zo serieus over Pokémon is als ik. De foto\'s per kaart laten exact zien wat je krijgt."' },
    'review.2.loc':     { en: 'The Hague · 1 month ago',              nl: 'Den Haag · 1 maand geleden' },
    'review.3.body':    { en: '"Funko Pop delivered within 24 hours, perfectly packed and exactly as described. That\'s the difference."',
                          nl: '"Funko Pop binnen 24 uur in huis, perfect verpakt en exact zoals beschreven. Daar koop je voor terug."' },
    'review.3.loc':     { en: 'Eindhoven · 3 weeks ago',              nl: 'Eindhoven · 3 weken geleden' },

    // Newsletter
    'newsletter.title':       { en: 'Never miss a drop',              nl: 'Mis nooit een drop' },
    'newsletter.body':        { en: 'Restocks, mystery boxes, and exclusive drops in your inbox first. Just the rare stuff — no spam.',
                                nl: 'Restocks, mystery boxes en exclusieve drops als eerste in je inbox. Alleen schaarse spullen — geen spam.' },
    'newsletter.placeholder': { en: 'you@example.com',                nl: 'jij@voorbeeld.nl' },
    'newsletter.cta':         { en: 'Subscribe',                      nl: 'Aanmelden' },
    'newsletter.mock':        { en: 'Mockup — not active yet',        nl: 'Mockup — niet actief' },

    // Footer
    'footer.brand':        { en: 'The home base for Pokémon cards, booster boxes and Funko Pops. Packed with love and shipped lightning-fast.',
                             nl: 'De thuisbasis voor Pokémon-kaarten, booster boxes en Funko Pops. Met liefde verpakt en supersnel verzonden.' },
    'footer.shop':         { en: 'Shop',              nl: 'Shop' },
    'footer.shop.sealed':  { en: 'Pokémon Sealed',    nl: 'Pokémon Sealed' },
    'footer.shop.singles': { en: 'Pokémon Singles',   nl: 'Pokémon Singles' },
    'footer.shop.graded':  { en: 'Pokémon Graded',    nl: 'Pokémon Graded' },
    'footer.shop.funko':   { en: 'Funko Pop',         nl: 'Funko Pop' },
    'footer.shop.mystery': { en: 'Mystery Boxes',     nl: 'Mystery Boxes' },
    'footer.shop.sale':    { en: 'Sale',              nl: 'Sale' },
    'footer.service':      { en: 'Customer service',  nl: 'Klantenservice' },
    'footer.service.contact':  { en: 'Contact',       nl: 'Contact' },
    'footer.service.shipping': { en: 'Shipping',      nl: 'Verzending' },
    'footer.service.returns':  { en: 'Returns',       nl: 'Retour' },
    'footer.service.faq':      { en: 'FAQ',           nl: 'FAQ' },
    'footer.service.track':    { en: 'Track & Trace', nl: 'Track & Trace' },
    'footer.company':         { en: 'Company',                  nl: 'Bedrijf' },
    'footer.company.about':   { en: 'About Funkymon',           nl: 'Over Funkymon' },
    'footer.company.blog':    { en: 'Blog',                     nl: 'Blog' },
    'footer.company.terms':   { en: 'Terms & Conditions',       nl: 'Algemene Voorwaarden' },
    'footer.company.privacy': { en: 'Privacy Policy',           nl: 'Privacybeleid' },
    'footer.company.cookies': { en: 'Cookie Policy',            nl: 'Cookiebeleid' },
    'footer.copy':            { en: '© 2026 Funkymon · CoC: 00000000 · VAT: NL000000000B01',
                                nl: '© 2026 Funkymon · KvK: 00000000 · BTW: NL000000000B01' },

    // Product page
    'breadcrumb.home':     { en: 'Home',           nl: 'Home' },
    'breadcrumb.shop':     { en: 'Shop',           nl: 'Shop' },
    'breadcrumb.category': { en: 'Pokémon Sealed', nl: 'Pokémon Sealed' },
    'breadcrumb.current':  { en: 'Product detail', nl: 'Productdetails' },

    'pdp.vendor':       { en: 'Pokémon · Sealed',     nl: 'Pokémon · Sealed' },
    'pdp.title':        { en: 'Product title goes here',
                          nl: 'Producttitel komt hier' },
    'pdp.rating':       { en: '4.9 · 38 reviews',     nl: '4,9 · 38 reviews' },
    'pdp.price.tax':    { en: 'Incl. VAT · Free shipping over €200',
                          nl: 'Incl. BTW · Gratis verzending vanaf €200' },
    'pdp.save':         { en: 'Save 10%',             nl: 'Bespaar 10%' },

    'pdp.meta.condition': { en: 'Condition',          nl: 'Conditie' },
    'pdp.meta.condition.value': { en: 'Brand new — sealed', nl: 'Nieuw — sealed' },
    'pdp.meta.edition':   { en: 'Edition',            nl: 'Editie' },
    'pdp.meta.edition.value':   { en: 'First print',  nl: 'First print' },
    'pdp.meta.sku':       { en: 'SKU',                nl: 'SKU' },
    'pdp.meta.sku.value': { en: 'FKM-0000-EX',        nl: 'FKM-0000-EX' },
    'pdp.meta.stock':     { en: 'Availability',       nl: 'Voorraad' },
    'pdp.meta.stock.value': { en: 'In stock',         nl: 'Op voorraad' },

    'pdp.variants.label':  { en: 'Variant',           nl: 'Variant' },
    'pdp.variant.single':  { en: 'Single pack',       nl: 'Single pack' },
    'pdp.variant.bundle':  { en: 'Bundle (×3)',       nl: 'Bundel (×3)' },
    'pdp.variant.box':     { en: 'Booster box',       nl: 'Booster box' },

    'pdp.add':       { en: 'Add to cart',                       nl: 'In winkelwagen' },
    'pdp.wishlist':  { en: 'Add to wishlist',                   nl: 'Aan verlanglijst toevoegen' },
    'pdp.stock':     { en: 'In stock — ready to ship today',    nl: 'Op voorraad — vandaag verzonden' },

    'pdp.trust.shipping':   { en: 'Free shipping over €200',    nl: 'Gratis verzending vanaf €200' },
    'pdp.trust.returns':    { en: '14-day returns',             nl: '14 dagen retour' },
    'pdp.trust.authentic':  { en: '100% authentic guarantee',   nl: '100% authenticiteitsgarantie' },
    'pdp.trust.support':    { en: 'Friendly support',           nl: 'Vriendelijke support' },

    'pdp.tabs.description': { en: 'Description',                nl: 'Beschrijving' },
    'pdp.tabs.specs':       { en: 'Specifications',             nl: 'Specificaties' },
    'pdp.tabs.shipping':    { en: 'Shipping & returns',         nl: 'Verzending & retour' },

    'pdp.desc.intro': { en: 'A short, punchy product description that captures what makes this collectible special — set, rarity, condition highlights, and why it belongs in a serious collection.',
                        nl: 'Een korte, krachtige productomschrijving die laat zien wat deze collectible bijzonder maakt — set, zeldzaamheid, conditie en waarom hij thuishoort in een serieuze verzameling.' },
    'pdp.desc.what':  { en: 'What you get',                     nl: 'Wat krijg je' },
    'pdp.desc.li1':   { en: 'Factory-sealed product, freshly pulled from official distribution.',
                        nl: 'Factory-sealed product, vers uit officiële distributie.' },
    'pdp.desc.li2':   { en: 'Shipped in a padded mailer with extra protection for the corners.',
                        nl: 'Verzonden in een gevoerde envelop met extra hoekbescherming.' },
    'pdp.desc.li3':   { en: 'Hand-checked by a Funkymon team member before it leaves the warehouse.',
                        nl: 'Handmatig gecontroleerd door een Funkymon-medewerker voor verzending.' },

    'pdp.specs.brand':     { en: 'Brand',          nl: 'Merk' },
    'pdp.specs.brand.value':  { en: 'Pokémon',      nl: 'Pokémon' },
    'pdp.specs.set':       { en: 'Set',            nl: 'Set' },
    'pdp.specs.set.value':    { en: 'TBD',          nl: 'Nog te bepalen' },
    'pdp.specs.release':   { en: 'Release year',   nl: 'Releasejaar' },
    'pdp.specs.release.value':{ en: '—',            nl: '—' },
    'pdp.specs.language':  { en: 'Language',       nl: 'Taal' },
    'pdp.specs.language.value':{ en: 'English',     nl: 'Engels' },
    'pdp.specs.cards':     { en: 'Cards per pack', nl: 'Kaarten per pack' },
    'pdp.specs.cards.value':  { en: '—',            nl: '—' },
    'pdp.specs.weight':    { en: 'Weight',         nl: 'Gewicht' },
    'pdp.specs.weight.value': { en: '—',            nl: '—' },

    'pdp.ship.title':     { en: 'Shipping',                                 nl: 'Verzending' },
    'pdp.ship.body':      { en: 'Order before 16:00 on a weekday and we ship the same day. Free shipping on orders above €200 within the Netherlands. International rates calculated at checkout.',
                            nl: 'Voor 16:00 op werkdagen besteld is dezelfde dag verzonden. Gratis verzending in Nederland boven €200. Internationale tarieven worden berekend bij checkout.' },
    'pdp.returns.title':  { en: 'Returns',                                  nl: 'Retour' },
    'pdp.returns.body':   { en: 'You have 14 days to return unopened products. We will refund the order amount within 5 working days of receiving the return.',
                            nl: 'Je hebt 14 dagen om ongeopende producten te retourneren. Wij vergoeden het orderbedrag binnen 5 werkdagen na ontvangst van de retour.' },

    'pdp.related.title': { en: 'You might also like',           nl: 'Misschien vind je dit ook leuk' },
    'pdp.related.body':  { en: 'Related products will appear here once the catalog is connected.',
                            nl: 'Gerelateerde producten verschijnen hier zodra de catalogus is gekoppeld.' },
    'pdp.zoom':          { en: 'Click to zoom',                 nl: 'Klik om te zoomen' },

    // ============ NAVIGATION ADDITIONS ============
    'nav.pokemon.sealed':  { en: 'Sealed',         nl: 'Sealed' },
    'nav.pokemon.singles': { en: 'Singles',        nl: 'Singles' },
    'nav.sell':            { en: 'We buy from you', nl: 'Wij kopen van jou' },
    'nav.grading':         { en: 'AI Digital Grading',     nl: 'AI Digital Grading' },
    'footer.service.sell':    { en: 'We buy from you', nl: 'Wij kopen van jou' },
    'footer.service.grading': { en: 'AI Digital Grading',      nl: 'AI Digital Grading' },

    // ============ LISTING PAGES (sealed / singles / funko) ============
    'listing.sealed.eyebrow':  { en: 'Pokémon · Sealed',
                                  nl: 'Pokémon · Sealed' },
    'listing.sealed.title':    { en: 'Pokémon Sealed Product',
                                  nl: 'Pokémon Sealed Product' },
    'listing.sealed.lead':     { en: 'Booster Boxes, Elite Trainer Boxes, Booster Bundles and tins — straight from official distribution, hand-checked before shipping.',
                                  nl: 'Booster Boxes, Elite Trainer Boxes, Booster Bundles en tins — direct uit officiële distributie, handmatig gecontroleerd voor verzending.' },

    'listing.singles.eyebrow': { en: 'Pokémon · Singles',
                                  nl: 'Pokémon · Singles' },
    'listing.singles.title':   { en: 'Pokémon Singles',
                                  nl: 'Pokémon Singles' },
    'listing.singles.lead':    { en: 'Pulled, sleeved, scanned. Holos, V/VMAX/ex, alt-art, full art and promo singles in the conditions you need.',
                                  nl: 'Gepulled, gesleeved, gescand. Holos, V/VMAX/ex, alt-art, full art en promo singles in de condities die je zoekt.' },

    'listing.funko.eyebrow':   { en: 'Funko Pop',
                                  nl: 'Funko Pop' },
    'listing.funko.title':     { en: 'Funko Pop! Figures',
                                  nl: 'Funko Pop! Figuren' },
    'listing.funko.lead':      { en: 'Marvel, DC, Anime, gaming and exclusives. Mint boxes preferred — and if they\'re not, you\'ll know before checkout.',
                                  nl: 'Marvel, DC, Anime, gaming en exclusives. Mint dozen waar mogelijk — is de doos niet perfect, dan zie je dat vóór checkout.' },

    'listing.toolbar.filter': { en: 'Filter',     nl: 'Filter' },
    'listing.toolbar.sort':   { en: 'Sort by',    nl: 'Sorteren' },
    'listing.toolbar.search': { en: 'Search',     nl: 'Zoeken' },
    'listing.sort.new':       { en: 'Newest first',           nl: 'Nieuwste eerst' },
    'listing.sort.priceAsc':  { en: 'Price: low to high',     nl: 'Prijs: laag naar hoog' },
    'listing.sort.priceDesc': { en: 'Price: high to low',     nl: 'Prijs: hoog naar laag' },
    'listing.sort.popular':   { en: 'Most popular',           nl: 'Meest populair' },
    'listing.filter.set':     { en: 'All sets',               nl: 'Alle sets' },
    'listing.filter.lang':    { en: 'Any language',           nl: 'Elke taal' },
    'listing.filter.cond':    { en: 'Any condition',          nl: 'Elke conditie' },
    'listing.filter.range':   { en: 'Any price',              nl: 'Elke prijs' },
    'listing.filter.cat':     { en: 'All categories',         nl: 'Alle categorieën' },
    'listing.empty.title':    { en: 'Catalog coming online soon',
                                  nl: 'Catalogus komt binnenkort online' },
    'listing.empty.body':     { en: 'We\'re wiring this category up to live inventory. Drop your email below and we\'ll ping you the moment it goes live.',
                                  nl: 'We koppelen deze categorie aan onze live voorraad. Laat je e-mail achter en je krijgt een seintje zodra hij live is.' },
    'listing.skeleton.hint':  { en: 'Live product here',      nl: 'Live product hier' },

    // ============ MYSTERY BOXES PAGE ============
    'mystery.eyebrow':  { en: 'Mystery Boxes',             nl: 'Mystery Boxes' },
    'mystery.title':    { en: 'Pick your Mystery Box tier', nl: 'Kies jouw Mystery Box tier' },
    'mystery.lead':     { en: 'Each box is hand-curated by the Funkymon team. Pick your tier, pick your preference (Pokémon or Funko Pops), and we do the rest.',
                          nl: 'Elke box wordt handmatig samengesteld door het Funkymon-team. Kies je tier, kies je voorkeur (Pokémon of Funko Pops) en wij doen de rest.' },
    'tier.cta':         { en: 'Add to cart',               nl: 'In winkelwagen' },
    'tier.popular':     { en: 'Most chosen',               nl: 'Meest gekozen' },
    'tier.ultimate':    { en: 'Ultimate · Limited',        nl: 'Ultimate · Beperkt' },

    'tier.pref.label':  { en: 'Pick your preference',      nl: 'Kies je voorkeur' },
    'tier.pref.pokemon':{ en: 'Pokémon',                   nl: 'Pokémon' },
    'tier.pref.funko':  { en: 'Funko Pops',                nl: 'Funko Pops' },
    'tier.pref.mix':    { en: 'Surprise me',               nl: 'Verras me' },

    'tier.shared.curated':   { en: 'Hand-curated by the Funkymon team',
                               nl: 'Met de hand samengesteld door het Funkymon-team' },
    'tier.shared.checked':   { en: 'Personally checked before shipping',
                               nl: 'Persoonlijk gecontroleerd voor verzending' },
    'tier.shared.packed':    { en: 'Lovingly packed, quickly shipped',
                               nl: 'Met liefde verpakt, snel verzonden' },
    'tier.shared.handwrite': { en: 'Handwritten Funkymon card',
                               nl: 'Handgeschreven Funkymon-kaartje' },
    'tier.shared.priority':  { en: 'Priority packing',
                               nl: 'Voorrang in verpakken' },
    'tier.shared.express':   { en: 'Free express shipping',
                               nl: 'Gratis express verzending' },

    'tier.25.title':    { en: 'Starter Box €25',           nl: 'Starter Box €25' },
    'tier.25.sub':      { en: 'A small mystery for a small budget',
                          nl: 'Een klein mysterie voor een klein budget' },

    'tier.50.title':    { en: 'Trainer Box €50',           nl: 'Trainer Box €50' },
    'tier.50.sub':      { en: 'Our most chosen tier',      nl: 'Onze meest gekozen tier' },

    'tier.100.title':   { en: 'Pro Box €100',              nl: 'Pro Box €100' },
    'tier.100.sub':     { en: 'For collectors who want more',
                          nl: 'Voor verzamelaars die meer willen' },

    'tier.200.title':   { en: 'Grail Box €200',            nl: 'Grail Box €200' },
    'tier.200.sub':     { en: 'Hard-to-find pieces in the mix',
                          nl: 'Lastig te vinden items in de mix' },

    'tier.500.title':   { en: 'Legendary Box €500',        nl: 'Legendary Box €500' },
    'tier.500.sub':     { en: 'Premium curation across the catalog',
                          nl: 'Premium curatie uit de hele catalogus' },

    'tier.1000.title':  { en: 'Champion Box €1000',         nl: 'Champion Box €1000' },
    'tier.1000.sub':    { en: 'The biggest curation we offer',
                          nl: 'De grootste curatie die we doen' },
    'tier.1000.lifetime': { en: 'Lifetime free AI Digital Grading included',
                            nl: 'Levenslang gratis AI Digital Grading inbegrepen' },
    'tier.1000.luca':   { en: 'Personal handwritten note from Luca',
                          nl: 'Persoonlijk handgeschreven kaartje van Luca' },

    // ============ BLOG / ABOUT ============
    'blog.eyebrow':  { en: 'Our story',         nl: 'Ons verhaal' },
    'blog.title':    { en: 'Behind Funkymon',   nl: 'Achter Funkymon' },
    'blog.lead':     { en: 'Why this shop exists, who runs it, and where it\'s going. From a private Pokémon collection to a webshop you can trust.',
                       nl: 'Waarom deze shop bestaat, wie hem runt en waar hij heen gaat. Van een privé Pokémon-verzameling naar een webshop waar je op kunt vertrouwen.' },

    'founder.role':  { en: 'Founder & Owner',   nl: 'Oprichter & Eigenaar' },
    'founder.name':  { en: 'Luca van Merksteijn', nl: 'Luca van Merksteijn' },
    'founder.bio':   { en: 'Funkymon started as a Friday-night ritual: pulling packs with friends, hunting down the cards we actually wanted, and arguing about which Funko Pop deserved the top shelf. After years of running a private collection that quietly turned into a side hustle, Luca founded Funkymon to give collectors the experience he kept wishing for himself — careful packaging, honest condition photos, fast shipping, and someone you can actually email.',
                       nl: 'Funkymon begon als een vrijdagavond-ritueel: packs openen met vrienden, jagen op die ene kaart die je nog miste en discussiëren over welke Funko Pop bovenaan de plank verdiende. Na jaren van een privé verzameling die stilletjes een side hustle werd, richtte Luca Funkymon op om verzamelaars de ervaring te geven die hij zelf altijd zocht — zorgvuldige verpakking, eerlijke conditiefoto\'s, snelle verzending en iemand die je écht kunt mailen.' },
    'founder.email-label': { en: 'Email Luca directly',    nl: 'Mail Luca direct' },

    'blog.posts.eyebrow': { en: 'From the blog',          nl: 'Uit de blog' },
    'blog.posts.title':   { en: 'Notes, drops & guides',  nl: 'Notities, drops & gidsen' },

    'blog.post.1.tag':     { en: 'Guide',                 nl: 'Gids' },
    'blog.post.1.title':   { en: 'How we grade and photograph every single',
                              nl: 'Hoe we elke single beoordelen en fotograferen' },
    'blog.post.1.excerpt': { en: 'A look behind the scenes at our scanning, sleeving, and condition-grading workflow — the boring stuff that makes the buying experience good.',
                              nl: 'Een blik achter de schermen op ons scan-, sleeve- en conditie-grading proces — het saaie werk dat de koopervaring goed maakt.' },
    'blog.post.1.meta':    { en: 'Coming soon',           nl: 'Binnenkort' },

    'blog.post.2.tag':     { en: 'Drop',                  nl: 'Drop' },
    'blog.post.2.title':   { en: 'Mystery Box restock — when and why',
                              nl: 'Mystery Box restock — wanneer en waarom' },
    'blog.post.2.excerpt': { en: 'Restocks happen on Fridays. Here is how we decide what goes in, and why some tiers sell out within minutes.',
                              nl: 'Restocks gebeuren op vrijdag. Zo bepalen wij wat erin gaat, en waarom sommige tiers binnen minuten uitverkocht zijn.' },
    'blog.post.2.meta':    { en: 'Coming soon',           nl: 'Binnenkort' },

    'blog.post.3.tag':     { en: 'Behind the shop',       nl: 'Achter de shop' },
    'blog.post.3.title':   { en: 'From private collection to webshop',
                              nl: 'Van privé verzameling naar webshop' },
    'blog.post.3.excerpt': { en: 'The honest version of the story — what worked, what didn\'t, and the boxes still in my attic.',
                              nl: 'De eerlijke versie van het verhaal — wat werkte, wat niet en welke dozen nog op mijn zolder staan.' },
    'blog.post.3.meta':    { en: 'Coming soon',           nl: 'Binnenkort' },

    // ============ SELL TO US (Buyback) ============
    'sell.eyebrow':  { en: 'We buy from you',  nl: 'Wij kopen van jou' },
    'sell.title':    { en: 'Sell your collectibles to Funkymon',
                       nl: 'Verkoop jouw collectibles aan Funkymon' },
    'sell.lead':     { en: 'Got Pokémon cards (English or Japanese) or Funko Pops you no longer love? Send us photos and we will get back to you with an indicative offer within 24 hours. Ship it in (shipping at your cost) and the final exact offer is yours.',
                       nl: 'Heb je Pokémon-kaarten (Engels of Japans) of Funko Pops die je niet meer hoeft? Stuur foto\'s en we komen binnen 24 uur met een indicatief bod. Stuur het in (verzendkosten voor jouw rekening) en je krijgt het definitieve, exacte bod.' },

    'sell.steps.eyebrow': { en: 'How it works', nl: 'Zo werkt het' },
    'sell.steps.title':   { en: 'Four steps to a fair offer', nl: 'Vier stappen naar een eerlijk bod' },

    'sell.step.1.title': { en: 'Upload photos',
                            nl: 'Upload foto\'s' },
    'sell.step.1.body':  { en: 'Front and back, on a flat surface, in good light. Add the card name or set if you know them.',
                            nl: 'Voor- en achterkant, op een platte ondergrond en in goed licht. Voeg de naam of set toe als je die kent.' },

    'sell.step.2.title': { en: 'Get an indicative offer',
                            nl: 'Ontvang een indicatief bod' },
    'sell.step.2.body':  { en: 'Within 24 hours we send a price check (current market value), a condition read, and our offer for that condition.',
                            nl: 'Binnen 24 uur krijg je een price check (huidige marktwaarde), een conditie-inschatting en ons bod voor die conditie.' },

    'sell.step.3.title': { en: 'Ship it in',
                            nl: 'Stuur het in' },
    'sell.step.3.body':  { en: 'Pack everything carefully (top-loader + sleeve recommended) and ship it to us. Shipping is at your own cost — we recommend a tracked label.',
                            nl: 'Verpak alles zorgvuldig (top-loader + sleeve aangeraden) en stuur het naar ons. Verzending is voor jouw rekening — we raden een Track & Trace label aan.' },

    'sell.step.4.title': { en: 'Receive the exact amount',
                            nl: 'Ontvang het exacte bedrag' },
    'sell.step.4.body':  { en: 'After hands-on inspection we confirm the final offer. Approve it and we pay out the same day via bank transfer or Funkymon credit.',
                            nl: 'Na inspectie met de hand bevestigen we het definitieve bod. Akkoord? Dan betalen we dezelfde dag uit via bankoverschrijving of Funkymon-tegoed.' },

    'sell.form.eyebrow': { en: 'Start now',        nl: 'Start direct' },
    'sell.form.title':   { en: 'Send us your photos',
                            nl: 'Stuur ons je foto\'s' },
    'sell.form.intro':   { en: 'Upload the front and back of the item, fill in a few details, and we will reply within 24 hours.',
                            nl: 'Upload de voor- en achterkant, vul wat details in, en je hoort binnen 24 uur van ons.' },
    'sell.form.upload.front': { en: 'Front photo',  nl: 'Foto voorkant' },
    'sell.form.upload.back':  { en: 'Back photo',   nl: 'Foto achterkant' },
    'sell.form.upload.hint':  { en: 'JPG or PNG · max 8 MB',
                                  nl: 'JPG of PNG · max 8 MB' },
    'sell.form.field.name':   { en: 'Item name (e.g. Charizard ex 199/197)',
                                  nl: 'Naam (bv. Charizard ex 199/197)' },
    'sell.form.field.set':    { en: 'Set / series',          nl: 'Set / serie' },
    'sell.form.field.cond':   { en: 'Your condition guess',  nl: 'Jouw inschatting conditie' },
    'sell.form.field.cond.opt.mint':    { en: 'Mint',         nl: 'Mint' },
    'sell.form.field.cond.opt.nm':      { en: 'Near Mint',    nl: 'Near Mint' },
    'sell.form.field.cond.opt.ex':      { en: 'Excellent',    nl: 'Excellent' },
    'sell.form.field.cond.opt.gd':      { en: 'Good',         nl: 'Good' },
    'sell.form.field.cond.opt.pl':      { en: 'Played',       nl: 'Played' },
    'sell.form.field.email':  { en: 'Your email',            nl: 'Jouw e-mailadres' },
    'sell.form.field.notes':  { en: 'Notes (optional)',      nl: 'Opmerkingen (optioneel)' },
    'sell.form.cta':          { en: 'Request indicative offer',
                                  nl: 'Vraag indicatief bod aan' },
    'sell.form.success':      { en: 'Thanks — we received your request. You\'ll get an answer within 24 hours.',
                                  nl: 'Bedankt — we hebben je aanvraag ontvangen. Je hoort binnen 24 uur van ons.' },

    'sell.example.eyebrow':   { en: 'Example offer',         nl: 'Voorbeeld bod' },
    'sell.example.title':     { en: 'What an offer looks like',
                                  nl: 'Zo ziet een bod eruit' },
    'sell.example.body':      { en: 'Every offer is fully itemised so you know exactly how we arrived at the number.',
                                  nl: 'Elk bod is volledig uitgesplitst zodat je precies weet hoe wij op het bedrag komen.' },
    'sell.offer.title':       { en: 'Charizard ex 199/197 — Indicative offer',
                                  nl: 'Charizard ex 199/197 — Indicatief bod' },
    'sell.offer.market':      { en: 'NM price (TCGplayer · USD)',
                                  nl: 'NM-prijs (TCGplayer · USD)' },
    'sell.offer.convert':     { en: 'Converted to EUR (current exchange rate)',
                                  nl: 'Omgerekend naar EUR (huidige wisselkoers)' },
    'sell.offer.percent':     { en: 'We pay approximately 70% of the EUR value',
                                  nl: 'Wij betalen ongeveer 70% van het EUR-bedrag' },
    'sell.offer.condition':   { en: 'Estimated condition (from photos)',
                                  nl: 'Geschatte conditie (uit foto\'s)' },
    'sell.offer.adjust':      { en: 'Condition adjustment',  nl: 'Conditie-aanpassing' },
    'sell.offer.our':         { en: 'Our indicative offer',  nl: 'Ons indicatief bod' },
    'sell.offer.note':        { en: 'This is an estimate based on photos. The final offer is confirmed after hands-on inspection.',
                                  nl: 'Dit is een schatting op basis van foto\'s. Het definitieve bod volgt na inspectie met de hand.' },

    // ============ AI GRADING PAGE ============
    'grading.eyebrow':  { en: 'AI Digital Grading',           nl: 'AI Digital Grading' },
    'grading.title':    { en: 'Estimate the grade before you send it in',
                          nl: 'Schat de grade in vóór je hem opstuurt' },
    'grading.lead':     { en: 'Upload front and back of your card and our AI returns an estimated grade in seconds. Centering, surface, corners, edges — broken down clearly. Then decide whether grading at PSA, CGC or TAG is worth it.',
                          nl: 'Upload voor- en achterkant van je kaart en onze AI geeft je in seconden een geschatte grade. Centering, surface, corners, edges — duidelijk uitgesplitst. Bepaal daarna of grading bij PSA, CGC of TAG de moeite waard is.' },

    'grading.demo.eyebrow':  { en: 'Grade your card',         nl: 'Grade je kaart' },
    'grading.demo.title':    { en: 'AI Digital Grading',       nl: 'AI Digital Grading' },
    'grading.demo.body':     { en: 'Upload front and back to get an instant grade estimate. Subscribers grade unlimited cards.',
                                nl: 'Upload voor- en achterkant voor een directe grade-schatting. Abonnees graden onbeperkt aantal kaarten.' },

    'grading.upload.front':       { en: 'Upload front',       nl: 'Upload voorkant' },
    'grading.upload.back':        { en: 'Upload back',        nl: 'Upload achterkant' },
    'grading.upload.hint':        { en: 'Square crop · good lighting · no glare',
                                     nl: 'Vierkant uitsnede · goed licht · geen glans' },
    'grading.analyze':            { en: 'Analyse card',       nl: 'Analyseer kaart' },
    'grading.reset':              { en: 'Reset',              nl: 'Reset' },
    'grading.hint':               { en: 'Upload front and back to start',
                                    nl: 'Upload voor- en achterkant om te starten' },

    'grading.progress.upload':    { en: 'Reading images…',                  nl: 'Beelden inlezen…' },
    'grading.progress.align':     { en: 'Aligning front & back…',           nl: 'Voor- en achterkant uitlijnen…' },
    'grading.progress.centering': { en: 'Measuring centering offsets…',     nl: 'Centering-afwijking meten…' },
    'grading.progress.surface':   { en: 'Scanning surface for scratches…',  nl: 'Surface scannen op krasjes…' },
    'grading.progress.corners':   { en: 'Inspecting corners…',              nl: 'Hoeken inspecteren…' },
    'grading.progress.edges':     { en: 'Inspecting edges…',                nl: 'Randen inspecteren…' },
    'grading.progress.confidence':{ en: 'Cross-checking with reference data…', nl: 'Vergelijken met referentiedata…' },
    'grading.progress.score':     { en: 'Calculating final grade…',         nl: 'Eindgrade berekenen…' },

    'grading.result.eyebrow':  { en: 'Result',               nl: 'Resultaat' },
    'grading.result.overall':  { en: 'Estimated grade',      nl: 'Geschatte grade' },
    'grading.result.bucket':   { en: 'Likely PSA bucket',    nl: 'Waarschijnlijke PSA bucket' },
    'grading.result.note':     { en: 'Send this card to PSA / CGC / TAG and we estimate a grade in this range.',
                                  nl: 'Stuur deze kaart naar PSA / CGC / TAG en we verwachten een grade in deze range.' },
    'grading.result.confidence': { en: 'Confidence',      nl: 'Betrouwbaarheid' },

    'grading.criterion.centering': { en: 'Centering', nl: 'Centering' },
    'grading.criterion.surface':   { en: 'Surface',   nl: 'Surface' },
    'grading.criterion.corners':   { en: 'Corners',   nl: 'Corners' },
    'grading.criterion.edges':     { en: 'Edges',     nl: 'Edges' },

    'grading.disclaimer': { en: 'AI Digital Grading is an estimate based on photos and is not a guaranteed grade. Final grades are determined by professional digital grading services.',
                            nl: 'AI Digital Grading is een schatting op basis van foto\'s en geen gegarandeerde grade. Definitieve grades worden bepaald door professionele grading-diensten.' },

    'grading.action.delete':    { en: 'Delete',                              nl: 'Verwijderen' },
    'grading.action.save-new':  { en: 'Save & grade another card',           nl: 'Opslaan & nieuwe kaart graden' },
    'grading.action.save':      { en: 'Save to collection',                  nl: 'Opslaan in collectie' },
    'grading.toast.saved':      { en: 'Saved to your collection',            nl: 'Opgeslagen in je collectie' },
    'grading.toast.removed':    { en: 'Removed from collection',             nl: 'Verwijderd uit collectie' },

    'collection.eyebrow':       { en: 'Your collection',                     nl: 'Jouw collectie' },
    'collection.title':         { en: 'Cards you have graded',               nl: 'Kaarten die je hebt gegrade' },
    'collection.empty.title':   { en: 'Nothing in your collection yet',      nl: 'Nog niets in je collectie' },
    'collection.empty.body':    { en: 'Grade a card above and save it — it will show up here with its grade.',
                                  nl: 'Grade een kaart hierboven en sla hem op — hij verschijnt hier met zijn grade.' },
    'collection.clear':         { en: 'Clear collection',                    nl: 'Collectie leegmaken' },

    'grading.lock.title':  { en: 'AI Digital Grading is locked',     nl: 'AI Digital Grading is vergrendeld' },
    'grading.lock.body.logged-out': { en: 'Sign in or create a free account to subscribe to AI Digital Grading.',
                                        nl: 'Log in of maak een gratis account aan om je op AI Digital Grading te abonneren.' },
    'grading.lock.body.needs-plan': { en: 'You need an active AI Digital Grading plan. Subscribe for €9.99/month or spend €100+ on the site for 30 days free.',
                                        nl: 'Je hebt een actief AI Digital Grading-abonnement nodig. Abonneer voor €9,99/maand of besteed €100+ op de site voor 30 dagen gratis.' },
    'grading.lock.login':    { en: 'Log in',            nl: 'Inloggen' },
    'grading.lock.signup':   { en: 'Create account',    nl: 'Account aanmaken' },
    'grading.lock.subscribe':{ en: 'Subscribe €9.99/mo', nl: 'Abonneren €9,99/mnd' },

    'grading.pricing.eyebrow': { en: 'Pricing',             nl: 'Prijzen' },
    'grading.pricing.title':   { en: 'Pick how you grade',  nl: 'Kies hoe je grade' },

    'grading.pricing.free.title':    { en: 'Try it free',                nl: 'Probeer gratis' },
    'grading.pricing.free.sub':      { en: '1 card per visit',           nl: '1 kaart per bezoek' },
    'grading.pricing.free.price':    { en: '€0',                          nl: '€0' },
    'grading.pricing.free.price-sub':{ en: 'No account needed',          nl: 'Geen account nodig' },
    'grading.pricing.free.li1':      { en: '1 estimate per session',     nl: '1 schatting per sessie' },
    'grading.pricing.free.li2':      { en: 'Per-criterion breakdown',    nl: 'Uitsplitsing per criterium' },
    'grading.pricing.free.li3':      { en: 'No saved history',           nl: 'Geen opgeslagen geschiedenis' },
    'grading.pricing.free.cta':      { en: 'Try the demo',               nl: 'Probeer de demo' },

    'grading.pricing.paid.title':    { en: 'AI Digital Grading Pro',             nl: 'AI Digital Grading Pro' },
    'grading.pricing.paid.sub':      { en: 'Unlimited grading',          nl: 'Onbeperkt graden' },
    'grading.pricing.paid.price':    { en: '€9.99',                       nl: '€9,99' },
    'grading.pricing.paid.price-sub':{ en: 'per month · cancel anytime', nl: 'per maand · altijd opzegbaar' },
    'grading.pricing.paid.li1':      { en: 'Unlimited cards',            nl: 'Onbeperkt aantal kaarten' },
    'grading.pricing.paid.li2':      { en: 'Saved history & comparisons',nl: 'Opgeslagen geschiedenis & vergelijking' },
    'grading.pricing.paid.li3':      { en: 'Priority processing',        nl: 'Voorrang in verwerking' },
    'grading.pricing.paid.li4':      { en: 'Pre-grading checklist before PSA submission',
                                        nl: 'Pre-grading checklist vóór PSA-submission' },
    'grading.pricing.paid.cta':      { en: 'Subscribe',                  nl: 'Abonneren' },
    'grading.pricing.paid.featured': { en: 'Most chosen',                nl: 'Meest gekozen' },

    'grading.pricing.spend.title':   { en: 'Free with €100+ spend',       nl: 'Gratis bij €100+ besteed' },
    'grading.pricing.spend.sub':     { en: 'Auto-unlocked for big buyers',nl: 'Automatisch ontgrendeld voor grote orders' },
    'grading.pricing.spend.price':   { en: '€0',                          nl: '€0' },
    'grading.pricing.spend.price-sub':{ en: 'for 30 days · auto-applied', nl: 'voor 30 dagen · automatisch toegepast' },
    'grading.pricing.spend.li1':     { en: 'Spend €100 or more on Funkymon', nl: 'Besteed €100 of meer op Funkymon' },
    'grading.pricing.spend.li2':     { en: 'Same features as AI Digital Grading Pro', nl: 'Zelfde features als AI Digital Grading Pro' },
    'grading.pricing.spend.li3':     { en: 'Renews each time you spend €100 in a month',
                                        nl: 'Verlengt elke keer dat je in een maand €100 besteedt' },
    'grading.pricing.spend.cta':     { en: 'Shop now',                    nl: 'Shop nu' },

    // ============ AUTH (login / signup / account) ============
    'auth.aside.title':      { en: 'Welcome to Funkymon',
                                nl: 'Welkom bij Funkymon' },
    'auth.aside.body':       { en: 'Your account unlocks order history, wishlist, the AI Digital Grading tool, and progress toward the free 30-day grading trial.',
                                nl: 'Je account geeft toegang tot je bestelgeschiedenis, verlanglijst, de AI Digital Grading-tool en je voortgang richting de gratis grading-trial van 30 dagen.' },
    'auth.aside.li1':        { en: 'Free 30 days AI Digital Grading after €100+ spend',
                                nl: 'Gratis 30 dagen AI Digital Grading bij €100+ besteed' },
    'auth.aside.li2':        { en: 'Track orders and returns in one place',
                                nl: 'Volg orders en retours op één plek' },
    'auth.aside.li3':        { en: 'Early access to drops and mystery boxes',
                                nl: 'Vroege toegang tot drops en mystery boxes' },

    'login.eyebrow':         { en: 'Sign in',          nl: 'Inloggen' },
    'login.title':           { en: 'Sign in to Funkymon', nl: 'Log in bij Funkymon' },
    'login.field.email':     { en: 'Email',            nl: 'E-mailadres' },
    'login.field.password':  { en: 'Password',         nl: 'Wachtwoord' },
    'login.cta':             { en: 'Sign in',          nl: 'Inloggen' },
    'login.no-account':      { en: 'New to Funkymon?', nl: 'Nieuw bij Funkymon?' },
    'login.signup-link':     { en: 'Create an account',nl: 'Maak een account aan' },

    'signup.eyebrow':        { en: 'Create account',         nl: 'Account aanmaken' },
    'signup.title':          { en: 'Create your Funkymon account',
                                nl: 'Maak je Funkymon-account aan' },
    'signup.field.name':     { en: 'Your name',              nl: 'Jouw naam' },
    'signup.field.email':    { en: 'Email',                  nl: 'E-mailadres' },
    'signup.field.password': { en: 'Password (min. 6 characters)',
                                nl: 'Wachtwoord (min. 6 tekens)' },
    'signup.cta':            { en: 'Create account',         nl: 'Account aanmaken' },
    'signup.has-account':    { en: 'Already a member?',      nl: 'Al een account?' },
    'signup.login-link':     { en: 'Sign in',                nl: 'Inloggen' },

    'auth.error.missing-fields': { en: 'Please fill in all fields.',
                                    nl: 'Vul alle velden in.' },
    'auth.error.no-account':     { en: 'No account found for that email.',
                                    nl: 'Geen account gevonden voor dit e-mailadres.' },
    'auth.error.bad-password':   { en: 'That password is incorrect.',
                                    nl: 'Wachtwoord onjuist.' },
    'auth.error.exists':         { en: 'An account with that email already exists.',
                                    nl: 'Er bestaat al een account met dit e-mailadres.' },
    'auth.error.weak-password':  { en: 'Password must be at least 6 characters.',
                                    nl: 'Wachtwoord moet minstens 6 tekens lang zijn.' },
    'auth.error.owner-reserved': { en: 'That email is reserved for the Funkymon owner.',
                                    nl: 'Dit e-mailadres is gereserveerd voor de Funkymon-eigenaar.' },

    'account.title':           { en: 'Your account',        nl: 'Jouw account' },
    'account.welcome':         { en: 'Welcome back',        nl: 'Welkom terug' },
    'account.badge.owner':     { en: '⭐ Owner',            nl: '⭐ Eigenaar' },
    'account.badge.member':    { en: 'Member',              nl: 'Lid' },
    'account.section.profile': { en: 'Profile',             nl: 'Profiel' },
    'account.profile.name':    { en: 'Name',                nl: 'Naam' },
    'account.profile.email':   { en: 'Email',               nl: 'E-mailadres' },
    'account.profile.member':  { en: 'Member since',        nl: 'Lid sinds' },

    'account.section.grading': { en: 'AI Digital Grading status',   nl: 'AI Digital Grading status' },
    'account.grading.active':  { en: 'Active',              nl: 'Actief' },
    'account.grading.inactive':{ en: 'Inactive',            nl: 'Inactief' },
    'account.grading.plan.owner':            { en: 'Free for life — owner perk',
                                                nl: 'Voor altijd gratis — owner-voordeel' },
    'account.grading.plan.paid':             { en: 'Paid plan — €9.99/month',
                                                nl: 'Betaald abonnement — €9,99/maand' },
    'account.grading.plan.free-with-spend':  { en: 'Free trial — based on your €100+ spend',
                                                nl: 'Gratis trial — gebaseerd op €100+ besteding' },
    'account.grading.plan.none':             { en: 'Not subscribed',
                                                nl: 'Niet geabonneerd' },
    'account.grading.renews':                { en: 'Renews / ends on',
                                                nl: 'Vernieuwt / eindigt op' },
    'account.grading.cta':                   { en: 'Open AI Digital Grading',
                                                nl: 'Open AI Digital Grading' },
    'account.grading.subscribe':             { en: 'Subscribe €9.99/mo',
                                                nl: 'Abonneren €9,99/mnd' },

    'account.section.spend':   { en: 'Loyalty & spend',     nl: 'Loyalty & besteding' },
    'account.spend.total':     { en: 'Total spent',         nl: 'Totaal besteed' },
    'account.spend.threshold': { en: 'Threshold for free AI Digital Grading',
                                  nl: 'Drempel voor gratis AI Digital Grading' },
    'account.spend.progress':  { en: 'Spend €100 to unlock 30 days of free AI Digital Grading',
                                  nl: 'Besteed €100 om 30 dagen gratis AI Digital Grading te ontgrendelen' },
    'account.spend.fake':      { en: 'Simulate a €25 purchase (demo)',
                                  nl: 'Simuleer een aankoop van €25 (demo)' },

    'account.section.orders':  { en: 'Orders',              nl: 'Bestellingen' },
    'account.orders.empty':    { en: 'You have no orders yet. Pick something up — your first order also counts toward the AI Digital Grading reward.',
                                  nl: 'Je hebt nog geen bestellingen. Pak iets uit de shop — je eerste bestelling telt ook mee voor de AI Digital Grading-beloning.' },

    'account.section.wishlist':{ en: 'Wishlist',            nl: 'Verlanglijst' },
    'account.wishlist.empty':  { en: 'No items in your wishlist yet.',
                                  nl: 'Nog geen items in je verlanglijst.' },

    'account.nav.dashboard':   { en: 'Dashboard',           nl: 'Dashboard' },
    'account.nav.grading':     { en: 'AI Digital Grading',          nl: 'AI Digital Grading' },
    'account.nav.orders':      { en: 'Orders',              nl: 'Bestellingen' },
    'account.nav.wishlist':    { en: 'Wishlist',            nl: 'Verlanglijst' },
    'account.nav.logout':      { en: 'Log out',             nl: 'Uitloggen' },

    'account.logged-out.title': { en: 'You are not signed in', nl: 'Je bent niet ingelogd' },
    'account.logged-out.body':  { en: 'Sign in to see your account.', nl: 'Log in om je account te zien.' },

    // ============ Widgets: search, cart, chat ============
    'search.placeholder':  { en: 'Search products, sets, Funko characters…',
                              nl: 'Zoek producten, sets, Funko-personages…' },
    'search.suggest':      { en: 'Try searching for',     nl: 'Probeer te zoeken op' },
    'search.shortcuts':    { en: 'Jump to',               nl: 'Direct naar' },
    'search.empty':        { en: "No live catalog yet — we'll connect search to inventory soon.",
                              nl: 'Nog geen live catalogus — we koppelen zoeken binnenkort aan voorraad.' },

    'cart.title':          { en: 'Your cart',             nl: 'Jouw winkelwagen' },
    'cart.empty.title':    { en: 'Your cart is empty',    nl: 'Je winkelwagen is leeg' },
    'cart.empty.body':     { en: 'Browse Pokémon, Funko, or grab a Mystery Box to get started.',
                              nl: 'Browse Pokémon, Funko of pak een Mystery Box om te beginnen.' },
    'cart.empty.cta':      { en: 'Explore Mystery Boxes', nl: 'Bekijk Mystery Boxes' },
    'cart.subtotal':       { en: 'Subtotal',              nl: 'Subtotaal' },
    'cart.shipping-note':  { en: 'Free shipping over €200',
                              nl: 'Gratis verzending vanaf €200' },
    'cart.checkout':       { en: 'Checkout',              nl: 'Afrekenen' },
    'cart.note':           { en: 'Checkout is not active yet — this is a demo store.',
                              nl: 'Checkout is nog niet actief — dit is een demo-shop.' },
    'cart.view-full':      { en: 'View full cart',        nl: 'Bekijk volledige winkelwagen' },

    'cart.page.eyebrow':   { en: 'Cart',                  nl: 'Winkelwagen' },
    'cart.page.title':     { en: 'Your cart',             nl: 'Jouw winkelwagen' },
    'cart.page.lead':      { en: "Review your items and check out when you're ready. Need help? Open the chat in the bottom right.",
                              nl: 'Bekijk je items en reken af wanneer je klaar bent. Hulp nodig? Open de chat rechtsonder.' },
    'cart.page.items':     { en: 'Items',                 nl: 'Items' },
    'cart.page.clear':     { en: 'Clear cart',            nl: 'Leegmaken' },
    'cart.page.summary':   { en: 'Order summary',         nl: 'Besteloverzicht' },
    'cart.page.shipping':  { en: 'Shipping',              nl: 'Verzending' },
    'cart.page.total':     { en: 'Total',                 nl: 'Totaal' },
    'cart.page.empty-body':{ en: 'Browse the categories below to start filling your cart, or open a Mystery Box.',
                              nl: 'Browse de categorieën hieronder om je winkelwagen te vullen, of pak een Mystery Box.' },

    'cart.recommend.eyebrow': { en: 'Recommended for you',
                                nl: 'Aanbevolen voor jou' },
    'cart.recommend.title':   { en: 'Add a Mystery Box to your order',
                                nl: 'Voeg een Mystery Box toe aan je bestelling' },
    'cart.recommend.all':     { en: 'All tiers →',        nl: 'Alle tiers →' },

    'chat.fab':            { en: 'Ask Funkymon',          nl: 'Vraag Funkymon' },
    'chat.title':          { en: 'Funkymon · AI assistant',
                              nl: 'Funkymon · AI-assistent' },
    'chat.status':         { en: 'Online · Reply in seconds',
                              nl: 'Online · Antwoord in seconden' },
    'chat.placeholder':    { en: 'Ask anything — shipping, AI Digital Grading, mystery boxes…',
                              nl: 'Vraag wat je wilt — verzending, AI Digital Grading, mystery boxes…' },
  };

  function detectLang() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
    return DEFAULT_LANG;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LANG;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.setAttribute('lang', lang);
    applyTranslations(lang);
    updateSwitchUI(lang);
  }

  function lookup(key, lang) {
    const entry = dict[key];
    if (!entry) return null;
    if (entry[lang]) return entry[lang];
    return entry[DEFAULT_LANG] || null;
  }

  function applyTranslations(lang) {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const value = lookup(el.getAttribute('data-i18n'), lang);
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      const value = lookup(el.getAttribute('data-i18n-html'), lang);
      if (value !== null) el.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const value = lookup(el.getAttribute('data-i18n-placeholder'), lang);
      if (value !== null) el.setAttribute('placeholder', value);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const value = lookup(el.getAttribute('data-i18n-aria'), lang);
      if (value !== null) el.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      const value = lookup(el.getAttribute('data-i18n-title'), lang);
      if (value !== null) el.setAttribute('title', value);
    });
  }

  function updateSwitchUI(lang) {
    document.querySelectorAll('[data-lang-switch]').forEach(function (btn) {
      const next = lang === 'en' ? 'nl' : 'en';
      const codeEl = btn.querySelector('[data-lang-code]');
      const labelEl = btn.querySelector('[data-lang-label]');
      if (codeEl) codeEl.textContent = next.toUpperCase();
      if (labelEl) labelEl.textContent = next === 'nl' ? 'Nederlands' : 'English';
      btn.setAttribute('aria-label',
        next === 'nl' ? 'Switch to Dutch' : 'Switch to English');
      btn.setAttribute('data-current-lang', lang);
    });
  }

  function init() {
    const current = detectLang();
    setLang(current);

    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-lang-switch]');
      if (!btn) return;
      const current = detectLang();
      setLang(current === 'en' ? 'nl' : 'en');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose for debugging / programmatic use
  window.FunkymonI18n = { setLang: setLang, getLang: detectLang };
})();
