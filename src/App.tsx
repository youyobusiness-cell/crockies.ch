import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Cookie, Instagram, Menu, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';

type Product = { id: string; name: string; kind: 'cookie' | 'gift'; description: string; palette: string[]; priceChf?: string; image?: string; ingredients?: string; allergens?: string[]; available?: boolean };
type CartLine = { id: string; quantity: number };
const PRODUCTS: Product[] = [
  { id: 'Chocolat-basique', name: 'Chocolat noir', kind: 'cookie', description: 'Le classique, celui qui ne déçoit jamais.', palette: ['#d79b5b', '#6c351d', '#9e522e'], priceChf: '4,50', image: 'assets/cookies/chocolat-noir.jpg', ingredients: 'Farine de blé (26,2 %), chocolat noir (23,7 %), cassonade (18,9 %), beurre (18,7 %), sucre roux (8,3 %), œufs (3,7 %), sel (0,4 %), bicarbonate de soude (0,2 %).', allergens: ['Gluten (blé)', 'Lait', 'Œufs', 'Soja (lécithine de soja)'], available: false },
  { id: 'Frambois-chocolat-blanc', name: 'Framboise et chocolat blanc', kind: 'cookie', description: 'Pour ceux qui aiment être surpris.', palette: ['#70402c', '#321910', '#a55d36'], priceChf: '4,50', image: 'assets/cookies/framboise-chocolat-blanc.jpg', ingredients: 'Farine de blé (26,2 %), chocolat blanc (11,8 %), framboise (11,8 %), cassonade (18,9 %), beurre (18,7 %), sucre roux (8,3 %), œufs (3,7 %), sel (0,4 %), bicarbonate de soude (0,2 %).', allergens: ['Gluten (blé)', 'Lait', 'Œufs'] },
  { id: 'Pistache-chocolat-blanc', name: 'Pistache et chocolat blanc', kind: 'cookie', description: 'Le goût qui a du caractère.', palette: ['#d9b873', '#79502d', '#a8773e'], priceChf: '4,50', image: 'assets/cookies/pistache-chocolat-blanc.jpg', ingredients: 'Farine de blé (26,2 %), chocolat blanc (11,8 %), pistache (11,8 %), cassonade (18,9 %), beurre (18,7 %), sucre roux (8,3 %), œufs (3,7 %), sel (0,4 %), bicarbonate de soude (0,2 %).', allergens: ['Gluten (blé)', 'Lait', 'Œufs', 'Fruits à coque (pistache)'] },
  { id: 'cacahuete-chocolat-noir', name: 'Cacahuète et chocolat noir', kind: 'cookie', description: 'La douceur de la cacahuète rencontre l’intensité du chocolat noir.', palette: ['#d9b873', '#321910', '#8e492e'], priceChf: '4,50', image: 'assets/cookies/cacahuete-chocolat-noir.jpg', ingredients: 'Farine de blé (26,2 %), cacahuètes (11,8 %), chocolat noir (11,8 %), cassonade (18,9 %), beurre (18,7 %), sucre roux (8,3 %), œufs (3,7 %), sel (0,4 %), bicarbonate de soude (0,2 %).', allergens: ['Gluten (blé)', 'Lait', 'Œufs', 'Arachides (cacahuète)', 'Soja (lécithine de soja)'], available: false },
  { id: 'petite-attention', name: 'La Petite Attention', kind: 'gift', description: 'Un petit geste qui arrive avec le sourire. Le plaisir de partager.', palette: ['#c78852', '#f1d9b6', '#ad6c48'] },
  { id: 'grand-moment', name: 'Le Grand Moment', kind: 'gift', description: 'Pour les grandes tablées et les souvenirs qui méritent leur boîte.', palette: ['#6b3526', '#f1d9b6', '#6b3526'] },
  { id: 'boite-bonheur', name: 'La Boîte à Bonheur', kind: 'gift', description: 'Une attention à offrir, à partager, ou à garder juste un peu.', palette: ['#849575', '#f1d9b6', '#849575'] },
];
const EMAIL = 'contact.crockies@gmail.com';
const CANCELLATION_NOTICE = 'En cas d’empêchement, merci de nous prévenir au moins une semaine à l’avance en écrivant à contact.crockies@gmail.com.';
const EMAILJS_CONFIGURED = Boolean(import.meta.env.VITE_EMAILJS_SERVICE_ID && import.meta.env.VITE_EMAILJS_TEMPLATE_ID && import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
const priceInCents = (product?: Product) => product?.priceChf ? Math.round(Number(product.priceChf.replace(',', '.')) * 100) : 0;
const formatChf = (amountInCents: number) => `${new Intl.NumberFormat('fr-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountInCents / 100)} CHF`;
const SOCIALS = [
  { name: 'Instagram', href: 'https://www.instagram.com/crockies.officiel/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@crockies.officiel' },
];
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

function readCart(): CartLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('crockies-cart-v1') ?? '[]');
    if (!Array.isArray(stored)) return [];
    return stored.filter((line): line is CartLine => {
      if (typeof line !== 'object' || line === null) return false;
      const value = line as Record<string, unknown>;
      return PRODUCTS.some((product) => product.id === value.id && product.kind === 'cookie')
        && PRODUCTS.find((product) => product.id === value.id)?.available !== false
        && Number.isInteger(value.quantity)
        && Number(value.quantity) > 0
        && Number(value.quantity) <= 99;
    });
  } catch {
    return [];
  }
}

function CookieDrawing({ palette, label }: { palette: string[]; label: string }) {
  const chips = [[75, 69, 10], [118, 82, 8], [93, 112, 11], [53, 119, 7], [132, 131, 10], [71, 151, 8], [112, 51, 6], [48, 89, 5]];
  return <svg className="cookie-illustration" viewBox="0 0 180 180" role="img" aria-label={`Illustration de cookie ${label}`}>
    <circle cx="90" cy="90" r="77" fill={palette[0]} />
    <circle cx="90" cy="90" r="70" fill="none" stroke="#f2d9bb" strokeWidth="2" opacity=".6" />
    {chips.map(([x, y, r], i) => <path key={i} d={`M ${x-r} ${y} Q ${x-r} ${y-r} ${x} ${y-r*.7} Q ${x+r} ${y-r} ${x+r*.8} ${y} Q ${x+r} ${y+r*.8} ${x} ${y+r} Q ${x-r} ${y+r*.6} ${x-r} ${y}Z`} fill={palette[1]} />)}
    <path d="M35 102c4 30 27 53 57 57" fill="none" stroke={palette[2]} strokeWidth="2" opacity=".55" />
    <circle cx="90" cy="90" r="77" fill="transparent" stroke="#fff2de" strokeWidth="1.3" opacity=".7" />
  </svg>;
}

function GiftDrawing({ palette }: { palette: string[] }) {
  return <div className="gift-box" style={{ background: palette[1] }} aria-hidden="true"><span className="gift-bow" style={{ borderColor: palette[2] }} /><span className="gift-letter">pour toi</span></div>;
}

function App() {
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderConfirmationOpen, setOrderConfirmationOpen] = useState(false);
  const [customerFirstName, setCustomerFirstName] = useState('');
  const [customerLastName, setCustomerLastName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupDateNotice, setPickupDateNotice] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [orderStatus, setOrderStatus] = useState('');
  const [orderEmailLink, setOrderEmailLink] = useState('');
  const [orderSending, setOrderSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const closeCartRef = useRef<HTMLButtonElement>(null);
  const orderConfirmationButtonRef = useRef<HTMLButtonElement>(null);
  const prepareOrderButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { try { localStorage.setItem('crockies-cart-v1', JSON.stringify(cart)); } catch { /* Browser storage can be unavailable; cart still works for this visit. */ } }, [cart]);
  useEffect(() => {
    const initialTargetId = window.location.hash.slice(1);
    if (!initialTargetId) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(initialTargetId)?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!cartOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = root.style.overflow;
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    root.style.overflow = 'hidden';
    return () => {
      body.style.position = previousBodyStyles.position;
      body.style.top = previousBodyStyles.top;
      body.style.width = previousBodyStyles.width;
      body.style.overflow = previousBodyStyles.overflow;
      root.style.overflow = previousRootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [cartOpen]);
  useEffect(() => {
    if (!cartOpen && !menuOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusFrame = cartOpen ? window.requestAnimationFrame(() => closeCartRef.current?.focus()) : 0;
    const onKeyDown = (event: KeyboardEvent) => {
      const confirmation = document.getElementById('order-confirmation');
      if (event.key === 'Escape') {
        if (confirmation) confirmation.querySelector<HTMLButtonElement>('[data-dismiss-confirmation]')?.click();
        else { setCartOpen(false); setMenuOpen(false); }
        return;
      }
      if (event.key !== 'Tab' || !cartOpen) return;
      const dialog = confirmation ?? document.getElementById('cart-dialog');
      const focusable = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')) : [];
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (focusFrame) window.cancelAnimationFrame(focusFrame);
      if (cartOpen) previousFocus?.focus();
    };
  }, [cartOpen, menuOpen]);
  useEffect(() => {
    if (orderConfirmationOpen) window.requestAnimationFrame(() => orderConfirmationButtonRef.current?.focus());
  }, [orderConfirmationOpen]);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const customerEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());
  const totalInCents = cart.reduce((sum, line) => sum + priceInCents(PRODUCTS.find((product) => product.id === line.id)) * line.quantity, 0);
  const add = (id: string) => {
    const product = PRODUCTS.find((item) => item.id === id);
    if (product?.kind !== 'cookie' || product.available === false) return;
    setCart((current) => current.some((line) => line.id === id)
      ? current.map((line) => line.id === id ? { ...line, quantity: Math.min(line.quantity + 1, 99) } : line)
      : [...current, { id, quantity: 1 }]);
    setAdded(id); window.setTimeout(() => setAdded((current) => current === id ? null : current), 1600);
  };
  const changeQuantity = (id: string, delta: number) => setCart((current) => current
    .map((line) => line.id === id ? { ...line, quantity: Math.max(0, Math.min(line.quantity + delta, 99)) } : line)
    .filter((line) => line.quantity > 0));
  const remove = (id: string) => setCart((current) => current.filter((line) => line.id !== id));
  const orderEmail = () => {
    const lines = cart.map((line) => {
      const product = PRODUCTS.find((item) => item.id === line.id);
      const lineTotal = priceInCents(product) * line.quantity;
      return `• ${line.quantity} × ${product?.name ?? line.id} — ${product?.priceChf ?? 'Prix à confirmer'} CHF / pièce — sous-total : ${formatChf(lineTotal)}`;
    });
    const subject = encodeURIComponent('Demande de commande — Crockies');
    const formattedDate = pickupDate.split('-').reverse().join('.');
    const body = encodeURIComponent(`Bonjour Crockies,\n\nPrénom : ${customerFirstName}\nNom : ${customerLastName}\nE-mail : ${customerEmail}\nTéléphone : ${customerPhone}\n\nJ’aimerais commander :\n\n${lines.join('\n')}\n\nTOTAL DES COOKIES : ${formatChf(totalInCents)}\n\nRETRAIT DEVANT LE COLLÈGE SAINTE-CROIX\nDate souhaitée : ${formattedDate}\nHeure souhaitée : ${pickupTime}\n\nMerci de me confirmer la disponibilité ainsi que la date et l’heure de retrait.\n\nCordialement,\n${customerFirstName} ${customerLastName}\n\n${CANCELLATION_NOTICE}`);
    return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };
  const prepareOrder = () => {
    setOrderConfirmationOpen(true);
  };
  const confirmOrder = async () => {
    setOrderConfirmationOpen(false);
    setOrderStatus('');
    setOrderEmailLink('');
    const fallbackMailto = orderEmail();
    const { VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY } = import.meta.env;
    if (!VITE_EMAILJS_SERVICE_ID || !VITE_EMAILJS_TEMPLATE_ID || !VITE_EMAILJS_PUBLIC_KEY) {
      setOrderStatus('L’envoi automatique n’est pas encore configuré. Vous pouvez envoyer la demande depuis votre messagerie.');
      setOrderEmailLink(fallbackMailto);
      return;
    }
    setOrderSending(true);
    try {
      const lines = cart.map((line) => {
        const product = PRODUCTS.find((item) => item.id === line.id);
        return `${line.quantity} × ${product?.name ?? line.id} — ${product?.priceChf ?? 'Prix à confirmer'} CHF / pièce — ${formatChf(priceInCents(product) * line.quantity)}`;
      });
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: VITE_EMAILJS_SERVICE_ID,
          template_id: VITE_EMAILJS_TEMPLATE_ID,
          user_id: VITE_EMAILJS_PUBLIC_KEY,
          template_params: {
            customer_name: `${customerFirstName} ${customerLastName}`,
            customer_email: customerEmail,
            customer_phone: customerPhone,
            order_details: lines.join('\n'),
            order_total: formatChf(totalInCents),
            pickup_location: 'Devant le Collège Sainte-Croix, Fribourg',
            pickup_date: pickupDate.split('-').reverse().join('.'),
            pickup_time: pickupTime,
            cancellation_notice: CANCELLATION_NOTICE,
          },
        }),
      });
      if (!response.ok) throw new Error('email-send-failed');
      setOrderStatus('Votre demande a été envoyée à Crockies. Un accusé de réception vient de vous être envoyé ; nous vous répondrons pour confirmer le rendez-vous.');
      setCart([]);
      setCustomerFirstName(''); setCustomerLastName(''); setCustomerEmail(''); setCustomerPhone(''); setPickupDate(''); setPickupTime('');
    } catch {
      setOrderStatus('L’envoi automatique a échoué. Vous pouvez envoyer la demande par e-mail.');
      setOrderEmailLink(fallbackMailto);
    } finally {
      setOrderSending(false);
    }
  };
  const dismissOrderConfirmation = () => {
    setOrderConfirmationOpen(false);
    window.requestAnimationFrame(() => prepareOrderButtonRef.current?.focus());
  };
  const closeMenu = () => setMenuOpen(false);
  const openCart = () => { closeMenu(); setCartOpen(true); };
  const nav = <><a className="nav-link" href="#histoire" onClick={closeMenu}>Notre histoire</a><a className="nav-link" href="#cookies" onClick={closeMenu}>Les cookies</a><a className="nav-link" href="#cadeaux" onClick={closeMenu}>Coffrets cadeaux</a><a className="nav-link" href="#contact" onClick={closeMenu}>Contact</a></>;
  return <div className="site-shell">
    <div className="top-note">Une petite douceur imaginée à Fribourg · élaborée en Suisse</div>
    <header className="site-header">
      <a href="#accueil" aria-label="Crockies, accueil"><img className="brand-logo" src={asset('assets/crockies-logo-header.png')} alt="Crockies" width="172" height="55" /></a>
      <nav className="desktop-nav" aria-label="Navigation principale">{nav}</nav>
      <div className="header-actions">
        <button className="cart-button" onClick={openCart} aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`} data-testid="button-open-cart"><ShoppingBag size={15} /> Panier <span className="cart-count" aria-live="polite">{count}</span></button>
        <button className="menu-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} data-testid="button-mobile-menu">{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
      </div>
      {menuOpen && <nav className="mobile-menu" id="mobile-navigation" aria-label="Navigation mobile">{nav}</nav>}
    </header>
    <main>
      <section className="hero" id="accueil">
        <div className="hero-copy">
          <div className="eyebrow">Fait pour les petits grands moments</div>
          <h1>Un cookie.<br /><em>Car un croc ne suffit pas.</em></h1>
          <p className="hero-lead">Des recettes pensées avec soin, préparées en Suisse. À offrir, à partager, ou à savourer.</p>
          <a className="button-dark" href="#cookies">Découvrir les cookies <ArrowRight size={15} /></a>
          <div className="hero-meta"><span className="swatches"><i style={{ background: '#dba96f' }} /><i style={{ background: '#6b351d' }} /><i style={{ background: '#a6b58f' }} /></span>De nouvelles éditions en lien avec les saisons et les fêtes seront disponibles au fil de l'année</div>
        </div>
        <div className="hero-art"><img className="hero-brand-mark" src={asset('assets/crockies-logo-hero.png')} alt="Crockies — cookies artisanaux, élaboré en Suisse" width="600" height="600" /></div>
        <div className="scroll-note">Une histoire à découvrir <ArrowDown size={12} /></div>
      </section>
      <section className="story-band" id="histoire">
        <div><div className="eyebrow">01 — L’aventure Crockies</div><h2>Une<br /><em>mini-entreprise</em> de<br />choc.</h2></div>
        <p className="story-copy">Crockies est une mini-entreprise fribourgeoise créée dans le cadre du Company Programme de Young Enterprise Switzerland. Notre concept est simple : prendre un cookie, lui donner plus de style et surtout le rendre exquis, pour qu’au final il finisse entre vos mains. Nos cookies sont fabriqués en Suisse par un partenaire spécialisé, avec des recettes gourmandes et des ingrédients soigneusement choisis. Vous n’allez cependant pas manger le même cookie toute l’année, Crockies s’adapte aux saisons et événements : Halloween, Noël, Saint-Nicolas… Bref, pas besoin de s'inventer des excuses pour en manger. Notre objectif ? Faire du cookie un produit de qualité, alléchant et à partager.</p>
        <div className="story-points"><div className="story-point"><strong>01</strong><span>Des recettes qui suivent les saisons et les occasions.</span></div><div className="story-point"><strong>02</strong><span>Des cookies élaborés en Suisse avec un partenaire spécialiste.</span></div></div>
      </section>
      <section className="section products-section" id="cookies">
        <div className="section-head"><div className="section-heading"><div className="eyebrow">02 — À découvrir</div><h2>Choisissez votre<br /><em>caractère.</em></h2></div><p className="section-intro">Quatre recettes à découvrir, chacune avec sa personnalité.</p></div>
        <div className="product-grid">{PRODUCTS.filter((product) => product.kind === 'cookie').map((product) => <article className="product-card" key={product.id} data-testid={`card-product-${product.id}`}>
          <div className={`cookie-plate${product.image ? ' cookie-plate-photo' : ''}`}>{product.image ? <img className="cookie-photo" src={asset(product.image)} alt={product.name} loading="lazy" decoding="async" width="1200" height="800" /> : <CookieDrawing palette={product.palette} label={product.name} />}</div><div className="product-info"><h3>{product.name}</h3>{product.available === false && <span className="stock-badge" role="status">Rupture de stock</span>}<p>{product.description}</p>{product.ingredients && <details className="product-details"><summary>Ingrédients et allergènes</summary><div className="product-details-content"><p><strong>Ingrédients</strong>{' '}{product.ingredients}</p><div className="product-allergens-title">Allergènes</div><ul className="product-allergens">{product.allergens?.map((allergen) => <li key={allergen}>{allergen}</li>)}</ul></div></details>}{product.priceChf && <div className="product-price" aria-label={`${product.priceChf} CHF la pièce`}><strong>{product.priceChf}</strong><span>CHF</span><small>la pièce</small></div>}<button className="card-add" onClick={() => add(product.id)} disabled={product.available === false} data-testid={`button-add-${product.id}`}>{product.available === false ? 'Indisponible' : added === product.id ? <><Check size={14} /> Ajouté au panier</> : 'Ajouter à ma demande'}</button></div>
        </article>)}</div>
      </section>
      <section className="section gift-section" id="cadeaux">
        <div className="section-head"><div className="section-heading"><div className="eyebrow" style={{ color: '#e6ad78' }}>03 — Le meilleur des cadeaux</div><h2>Pour vous ou<br /><em>comme cadeau.</em></h2></div><p className="section-intro">Nos coffrets cadeaux arrivent bientôt.</p></div>
        <div className="gift-grid">{PRODUCTS.filter((product) => product.kind === 'gift').map((product) => <article className="gift-card" key={product.id} data-testid={`card-product-${product.id}`}>
          <div className="gift-art"><GiftDrawing palette={product.palette} /><span className="gift-seal">avec<br />soin</span></div><div className="gift-info"><h3>{product.name}</h3><small>Coffret cadeau</small><p>{product.description}</p><div className="gift-coming-soon" role="status">Bientôt disponible</div></div>
        </article>)}</div>
      </section>
      <section className="section note-section">
        <div><div className="eyebrow">04 — Le petit mot</div><h2>Les mots<br />restent.<br /><em>Les miettes<br />aussi.</em></h2></div>
        <div className="note-card"><span>Une carte dans chaque boîte</span><p>« Pour une personne vraiment croquante. »</p><small>Un petit mot, une grande attention.</small></div>
      </section>
      <section className="section process-section">
        <div className="section-head"><div className="section-heading"><div className="eyebrow">05 — En toute simplicité</div><h2>Une demande,<br /><em>pas un paiement.</em></h2></div><p className="section-intro">Le panier vous aide à préparer votre message. C’est Crockies qui vous répondra pour la suite.</p></div>
        <div className="process-grid"><div className="process-item"><b>01</b><h3>Composez votre sélection</h3><p>Ajoutez les recettes de cookies disponibles à votre panier. Les coffrets cadeaux arriveront bientôt.</p></div><div className="process-item"><b>02</b><h3>Envoyez votre demande</h3><p>Indiquez vos coordonnées et le créneau souhaité pour un retrait devant le Collège Sainte-Croix.</p></div><div className="process-item"><b>03</b><h3>Nous vous répondons</h3><p>{EMAILJS_CONFIGURED ? 'Un accusé de réception automatique vous est envoyé. Crockies confirme ensuite la disponibilité et le rendez-vous par e-mail.' : 'Un e-mail prérempli s’ouvre pour que vous puissiez envoyer la demande. Crockies vous répond pour confirmer la disponibilité et le rendez-vous.'}</p></div></div>
      </section>
      <section className="section contact-section" id="contact">
        <div className="contact-copy"><div className="eyebrow">06 — Parlons cookies</div><h2>Une question,<br /><em>une envie.</em></h2><p>Pour une demande de coffret, une question sur les recettes ou simplement pour nous écrire, contactez-nous directement.</p><a className="button-outline" href={`mailto:${EMAIL}`}>Écrire à Crockies <ArrowRight size={15} /></a></div>
        <div className="contact-card"><div className="eyebrow">Crockies · Fribourg</div><address>Route du Château 14<br />1772 Nierlet-les-Bois<br />Suisse</address><a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}</a><p>{EMAILJS_CONFIGURED ? 'Un accusé de réception automatique confirme la réception de la demande. La commande n’est confirmée qu’après la réponse de Crockies.' : 'La demande est envoyée par e-mail. La commande n’est confirmée qu’après la réponse de Crockies.'}</p><a className="button-light" href="#cookies">Préparer une demande <ArrowRight size={14} /></a></div>
      </section>
    </main>
    <footer className="footer">
        <div className="footer-main"><div className="footer-brand"><a href="#accueil" aria-label="Retour à l’accueil Crockies"><img src={asset('assets/crockies-logo-footer.png')} alt="Crockies" width="190" height="61" /></a><p>Des recettes imaginées avec soin à Fribourg. Des petits plaisirs à partager, élaborés en Suisse.</p><div className="social-links">{SOCIALS.map((social) => <a href={social.href} key={social.name} target="_blank" rel="noopener noreferrer" aria-label={`Crockies sur ${social.name}`} data-testid={`link-social-${social.name.toLowerCase()}`}>{social.name === 'Instagram' ? <Instagram size={15} /> : social.name === 'TikTok' ? <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.4v13.67a2.9 2.9 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9c0-.23-.03-.46-.08-.68v-3.47a6.3 6.3 0 0 0-2.82-.67A6.32 6.32 0 1 0 15.82 17V9.98a8.16 8.16 0 0 0 4.77 1.54V8.12a4.85 4.85 0 0 1-1-.1Z" /></svg> : <span style={{ fontWeight: 700, fontSize: 14 }}>f</span>}</a>)}</div></div><div className="footer-links"><h4>Découvrir</h4><a href="#histoire">Notre histoire</a><a href="#cookies">Les cookies</a><a href="#cadeaux">Les coffrets</a></div><div className="footer-links"><h4>Nous écrire</h4><a href={`mailto:${EMAIL}`}>{EMAIL}</a><span style={{ color: '#d6c0b0', fontSize: 11, lineHeight: 1.7 }}>Route du Château 14<br />1772 Nierlet-les-Bois, Suisse</span></div><div className="footer-links"><h4>Légal</h4><a href={asset('legal/mentions-legales.html')}>Mentions légales</a><a href={asset('legal/cgv.html')}>CGV</a><a href={asset('legal/confidentialite.html')}>Confidentialité</a><a href={asset('legal/cookies.html')}>Cookies</a><a href={asset('legal/remboursements.html')}>Remboursements</a><a href={asset('legal/conditions-utilisation.html')}>Conditions d'utilisation</a></div></div>
      <div className="footer-bottom"><span>© Crockies — mini-entreprise à Fribourg</span><span>Élaboré en Suisse · avec soin</span></div>
    </footer>
      {cartOpen && <><button className="drawer-backdrop" aria-label="Fermer le panier" onClick={() => setCartOpen(false)} /><aside className="cart-drawer" id="cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div className="drawer-head"><h2 id="cart-title">Votre sélection <span style={{ color: '#9b5435' }}>({count})</span></h2><button className="icon-button" ref={closeCartRef} aria-label="Fermer le panier" onClick={() => setCartOpen(false)}><X size={18} /></button></div>
      {cart.length ? <><div className="cart-items">{cart.map((line) => { const product = PRODUCTS.find((item) => item.id === line.id); if (!product) return null; return <div className="cart-row" key={line.id} data-testid={`cart-line-${line.id}`}><div className="cart-mini">{product.kind === 'cookie' ? (product.image ? <img className="cookie-photo" src={asset(product.image)} alt={product.name} loading="lazy" decoding="async" width="1200" height="800" /> : <CookieDrawing palette={product.palette} label={product.name} />) : <GiftDrawing palette={product.palette} />}</div><div><h3>{product.name}</h3><small>{product.kind === 'gift' ? 'Coffret cadeau' : 'Recette de cookie'}</small>{product.priceChf && <div className="cart-price">{product.priceChf} CHF / pièce · {formatChf(priceInCents(product) * line.quantity)} au total</div>}<div className="qty-control"><button aria-label={`Diminuer ${product.name}`} onClick={() => changeQuantity(line.id, -1)}><Minus size={12} /></button><span aria-label={`Quantité ${line.quantity}`}>{line.quantity}</span><button aria-label={`Augmenter ${product.name}`} onClick={() => changeQuantity(line.id, 1)}><Plus size={12} /></button><button className="remove-button" aria-label={`Retirer ${product.name} du panier`} onClick={() => remove(line.id)}><span className="remove-icon"><Trash2 size={12} /></span><span className="remove-label">Retirer</span></button></div></div></div>; })}</div><div className="drawer-foot"><div className="cart-total"><span>Total des cookies</span><strong>{formatChf(totalInCents)}</strong></div><div className="pickup-fields"><h3 className="form-heading">Coordonnées</h3><p className="form-intro">{EMAILJS_CONFIGURED ? "Remplissez ce formulaire pour envoyer votre demande et recevoir un accusé de réception par e-mail. Crockies vous répondra ensuite pour confirmer le rendez-vous." : "Remplissez ce formulaire pour préparer votre demande. Votre messagerie s’ouvrira avec un e-mail prérempli à envoyer."}</p><div className="customer-name-fields"><label>Prénom<input type="text" autoComplete="given-name" value={customerFirstName} onChange={(event) => setCustomerFirstName(event.target.value)} required /></label><label>Nom<input type="text" autoComplete="family-name" value={customerLastName} onChange={(event) => setCustomerLastName(event.target.value)} required /></label></div><label>Adresse e-mail<input type="email" autoComplete="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} required /></label><label>Numéro de téléphone<input type="tel" inputMode="tel" autoComplete="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="Ex. 079 123 45 67" required /></label><p>Retrait en main propre devant le Collège Sainte-Croix, à Fribourg.</p><div className="pickup-date-time"><label>Date de récupération<span className="pickup-input-frame"><input type="date" value={pickupDate} onChange={(event) => { const value = event.target.value; if (value && value.slice(5, 7) === '01' && Number(value.slice(8, 10)) <= 14) { setPickupDate(''); setPickupDateNotice('Les retraits ne sont pas disponibles du 1er au 14 janvier.'); } else { setPickupDate(value); setPickupDateNotice(''); } }} aria-describedby="pickup-date-notice" required /></span></label><label>Heure de récupération<span className="pickup-input-frame"><input type="time" value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} required /></span></label></div><p className="pickup-date-notice" id="pickup-date-notice" aria-live="polite">{pickupDateNotice || 'Retrait indisponible du 1er au 14 janvier.'}</p><p className="cancellation-notice">{CANCELLATION_NOTICE}</p></div><button ref={prepareOrderButtonRef} className="button-dark" type="button" disabled={orderSending || !customerFirstName.trim() || !customerLastName.trim() || !customerEmailValid || !customerPhone.trim() || !pickupDate || !pickupTime} onClick={prepareOrder}>Préparer ma commande <ArrowRight size={15} /></button></div></> : <div className="empty-cart"><div><Cookie size={30} strokeWidth={1.3} color="#9b5435" /><h3>Un panier tout doux.</h3><p>Votre sélection est vide pour le moment. Choisissez une recette de cookie qui vous plaît.</p><a className="button-dark" href="#cookies" onClick={() => setCartOpen(false)}>Découvrir les recettes <ArrowRight size={14} /></a></div></div>}{orderSending && <p role="status">Envoi de votre demande…</p>}{orderStatus && <p role="status">{orderStatus} {orderEmailLink && <a href={orderEmailLink}>Ouvrir un e-mail prêt à envoyer</a>}</p>}</aside></>}
    {orderConfirmationOpen && <><button className="order-confirm-backdrop" aria-label="Fermer le message" data-dismiss-confirmation onClick={dismissOrderConfirmation} /><section className="order-confirm-dialog" id="order-confirmation" role="alertdialog" aria-modal="true" aria-labelledby="order-confirm-title" aria-describedby="order-confirm-message"><span className="order-confirm-mark" aria-hidden="true">!</span><p className="eyebrow">Avant de préparer la commande</p><h2 id="order-confirm-title">En cas d’empêchement</h2><p id="order-confirm-message">{CANCELLATION_NOTICE}</p><div className="order-confirm-actions"><button type="button" className="button-outline" data-dismiss-confirmation onClick={dismissOrderConfirmation}>Retour</button><button ref={orderConfirmationButtonRef} type="button" className="button-dark" onClick={confirmOrder} disabled={orderSending}>{orderSending ? "Envoi…" : "OK, envoyer ma demande"} <ArrowRight size={16} /></button></div></section></>}
  </div>;
}

export default App;
