import { createFileRoute, useHydrated } from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Check, ChevronDown, CircleCheck, CreditCard, Heart, LockKeyhole, Minus, Package, Palette, Pause, Play, Plus, ShieldCheck, ShoppingBag, Sparkles, Star, Truck, Utensils, X } from 'lucide-react';
import bowl from '../assets/cowboy-bowl.webp.asset.json';
import family from '../assets/family-spread.webp.asset.json';
import dip from '../assets/dip-and-share.webp.asset.json';
import gathering from '../assets/gather-round.webp.asset.json';
import centerpiece from '../assets/country-centerpiece.webp.asset.json';
import { addCartItem, bundles, cartTotal, countdownParts, money, secondsToMidnight, STRIPE_CHECKOUT_URL, colors, type CartItem, type Color } from '../lib/store';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Cowboy Hat Serving Bowl | Saddle & Salsa' },
    { name: 'description', content: 'Bring country style to your table with the ceramic Cowboy Hat Serving Bowl. Choose your color, bundle up and enjoy free tracked shipping.' },
    { property: 'og:title', content: 'Cowboy Hat Serving Bowl | Saddle & Salsa' },
    { property: 'og:description', content: 'A little western charm. A whole lot of good company. Country style for the table.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Storefront,
});

const photos = [
  { ...family, alt: 'Family sharing snacks from the cowboy hat serving bowl' },
  { ...bowl, alt: 'Glazed cowboy hat serving bowl, shown in orange' },
  { ...centerpiece, alt: 'Cowboy hat bowl filled with nuts, cheese and crackers' },
  { ...dip, alt: 'Sharing chips and dip around the cowboy hat bowl' },
];
type Photo = { url: string; alt: string; asset_id?: string };
// Photos per color. To add photos for a color, import them like the ones above and list them here,
// e.g. 'Pure Blue': [{ ...blueFront, alt: 'Pure Blue cowboy hat bowl' }, ...].
// A color with an empty list shows the default photos.
const colorPhotos: Record<Color, Photo[]> = {
  'Pure White': [],
  'Brown with Spots': [],
  'Pure Blue': [],
  'Blue with Spots': [],
  'Pink with Spots': [],
  'Pure Brown': [],
  'Pure Pink': [],
};
const detailItems = [
  ['What’s included', 'One ceramic cowboy hat bowl in your chosen color per hat ordered. Fill the crown with salsa or dip, and the brim with chips, nuts or candy. Food not included.'],
  ['How to use it', 'Fill the crown with your favorite dip. Arrange snacks around the brim, then set it in the middle of the table and let everyone dig in.'],
  ['Care', 'Hand wash recommended. It’s ceramic, so handle it with care.'],
  ['Shipping and delivery', 'Free shipping on every order. Your bowl arrives in up to 48 hours, with tracking sent to you by email.'],
  ['Our promise', 'If your bowl arrives damaged, faulty or incorrect, email us and we’ll put it right.'],
];
const faqItems = [
  ['What is it made of?', 'Glazed ceramic, with a smooth finish and a whole lot of country character.'],
  ['What can I put in it?', 'Salsa, queso or dip in the crown. Chips, nuts, candy or your favorite snacks around the brim. It’s lovely for salad, too.'],
  ['Which colors are available?', 'Choose Pure White, Brown with Spots, Pure Blue, Blue with Spots, Pink with Spots, Pure Brown or Pure Pink. Photos of each color are coming soon.'],
  ['Is it a good gift?', 'Absolutely. For birthdays, anniversaries, holidays or the friend who loves to host, it’s a gift that brings everyone to the table.'],
  ['When will my order arrive?', 'In up to 48 hours. Shipping is free, and we’ll email you tracking so you can follow your order.'],
];

function Brand({ small = false }: { small?: boolean }) {
  return <span className={`brand ${small ? 'brand-small' : ''}`}><span className="brand-star">✦</span><span>Saddle <span className="brand-amp">&</span> Salsa</span><span className="brand-sub">COUNTRY STYLE. GOOD COMPANY.</span></span>;
}
function Photo({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img className={`story-photo ${className}`} src={src} alt={alt} width={860} height={860} loading="lazy" />;
}
function Details({ items, defaultOpen }: { items: string[][]; defaultOpen?: string }) {
  return <Accordion.Root type="multiple" defaultValue={defaultOpen ? [defaultOpen] : []} className="accordions">
    {items.map(([title, content]) => <Accordion.Item key={title} value={title ?? ''} className="accordion-item">
      <Accordion.Header><Accordion.Trigger className="accordion-trigger">{title}<Plus size={17} className="accordion-plus" /></Accordion.Trigger></Accordion.Header>
      <Accordion.Content className="accordion-content"><p>{content}</p></Accordion.Content>
    </Accordion.Item>)}
  </Accordion.Root>;
}
function Drawer({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal>
    <Dialog.Overlay className="drawer-overlay" />
    <Dialog.Content className="drawer-content" aria-describedby={undefined}>
      <span className="drawer-handle" /><div className="drawer-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close drawer"><X size={22} /></Dialog.Close></div>
      {children}
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}

function Storefront() {
  const hydrated = useHydrated();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [color, setColor] = useState<Color>('Pure White');
  const [bundleIndex, setBundleIndex] = useState(0);
  const selected = bundles[bundleIndex] ?? bundles[0];
  const [remaining, setRemaining] = useState<number | null>(null);
  const [scrolling, setScrolling] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [emailNotice, setEmailNotice] = useState(false);
  const [search, setSearch] = useState('');
  const [buyVisible, setBuyVisible] = useState(true);
  const buyRef = useRef<HTMLDivElement>(null);
  const shownPhotos: Photo[] = colorPhotos[color].length ? colorPhotos[color] : photos;
  const activePhoto = shownPhotos[photoIndex] ?? shownPhotos[0]!;
  const parts = remaining === null ? ['--', '--', '--'] : countdownParts(remaining);
  const clockText = `${parts[0]}h ${parts[1]}m ${parts[2]}s`;
  const itemCount = cart.reduce((count, item) => count + item.bundleCount * item.quantity, 0);
  const total = cartTotal(cart);

  useEffect(() => {
    const tick = () => setRemaining(secondsToMidnight(new Date()));
    tick(); const interval = window.setInterval(tick, 1000);
    setScrolling(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setBuyVisible(entry?.isIntersecting ?? false), { threshold: 0 });
    if (buyRef.current) observer.observe(buyRef.current);
    return () => observer.disconnect();
  }, []);
  const shop = () => { document.getElementById('buy-box')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); };
  const addToCart = () => { setCart(items => addCartItem(items, color, selected)); setCheckoutNotice(false); setCartOpen(true); };
  const changeQuantity = (index: number, delta: number) => setCart(items => items.map((item, i) => i === index ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0));

  return <div className="store-page">
    <div className="announcement">
      <div className="sale-clock"><Sparkles size={12} /> Sale ends in <span data-testid="top-countdown">{clockText}</span></div>
      <div className="announcement-bottom"><div className={`marquee ${scrolling ? 'is-playing' : ''}`}><span>✦ &nbsp; Free shipping on every order &nbsp; ✦ &nbsp; Delivered in up to 48 hours &nbsp; ✦ &nbsp; Secure checkout &nbsp; </span><span aria-hidden="true">✦ &nbsp; Free shipping on every order &nbsp; ✦ &nbsp; Delivered in up to 48 hours &nbsp; ✦ &nbsp; Secure checkout &nbsp; </span></div>{hydrated && <button className="marquee-control" aria-label={scrolling ? 'Pause announcements' : 'Play announcements'} onClick={() => setScrolling(!scrolling)}>{scrolling ? <Pause size={11} /> : <Play size={11} />}</button>}</div>
    </div>
    <header className="store-header">
      <nav aria-label="Main navigation"><a href="#top">Home</a><a href="#buy-box" onClick={e => { e.preventDefault(); shop(); }}>Catalog</a></nav>
      <a className="logo-link" href="#top" aria-label="Saddle & Salsa home"><Brand small /></a>
      <button className="icon-button cart-icon" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${itemCount} hats`}><ShoppingBag size={22} />{itemCount > 0 && <span className="cart-count">{itemCount}</span>}</button>
    </header>
    <main id="top">
      <section className="product-section" aria-label="Shop Cowboy Hat Serving Bowl">
        <div className="gallery"><div className="main-photo-wrap"><img className="main-photo" src={activePhoto.url} alt={activePhoto.alt} width={860} height={860} fetchPriority="high" /><span className="photo-counter">{photoIndex + 1} / {shownPhotos.length}</span><button className="gallery-next" onClick={() => setPhotoIndex(i => (i + 1) % shownPhotos.length)} aria-label="Next product photo"><ChevronDown size={20} /></button></div>
          <div className="thumbnails">{shownPhotos.map((photo, i) => <button key={photo.asset_id ?? photo.url} aria-label={`View product photo ${i + 1}`} aria-pressed={i === photoIndex} className={`thumbnail ${i === photoIndex ? 'selected' : ''}`} onClick={() => setPhotoIndex(i)}><img src={photo.url} alt={photo.alt} width={100} height={100} loading="lazy" /></button>)}</div>
          <fieldset className="color-picker"><legend>Color: <span>{color}</span></legend><div className="swatches">{colors.map(c => <button key={c.name} type="button" aria-label={`Select ${c.name}`} title={c.name} aria-pressed={c.name === color} className={`swatch ${c.name === color ? 'selected' : ''}`} style={{ background: c.swatch }} onClick={() => { setColor(c.name); setPhotoIndex(0); }}>{c.name === color && <Check size={18} className="swatch-check" />}</button>)}</div></fieldset>
        </div>
        <div id="buy-box" ref={buyRef} className="buy-box">
          <p className="eyebrow">MADE FOR COUNTRY TABLES</p>
          <span className="sale-pill"><span />Limited-time sale</span>
          <h1>Cowboy Hat<br />Serving Bowl</h1>
          <p className="product-intro">A little western charm. A whole lot of good company.</p>
          <div className="price-row"><strong>$97.00</strong><del>$129.00</del><span className="save-badge">Save 25%</span></div>
          <div className="feature-chips"><span><Sparkles size={16} />Glazed ceramic</span><span><Utensils size={16} />Holds chips and salsa</span><span><Palette size={16} />Pick your color</span><span><Truck size={16} />Arrives in 48 hours</span></div>
          
          <fieldset className="bundle-picker"><legend>Choose your bundle</legend><div className="bundle-list">{bundles.map((bundle, i) => <label key={bundle.count} className={`bundle-card ${bundleIndex === i ? 'selected' : ''}`}><input type="radio" name="bundle" value={bundle.count} checked={bundleIndex === i} onChange={() => setBundleIndex(i)} /><span className="radio-circle" /><span className="bundle-copy"><strong>{bundle.name}</strong><span>{bundle.subtitle}</span><span className="bundle-savings">Save {money(bundle.save)}</span></span><span className="bundle-price"><strong>{money(bundle.price)}</strong><del>{money(bundle.compare)}</del></span>{bundle.tag && <span className="bundle-tag">{bundle.tag}</span>}</label>)}</div></fieldset>
          <button className="button primary add-button" onClick={addToCart}><ShoppingBag size={19} />Add to cart · {money(selected.price)}<ArrowRight size={18} /></button>
          <div className="trust-row"><span><Truck size={17} />Tracked shipping</span><span><LockKeyhole size={17} />Secure checkout</span><span><CreditCard size={17} />Major cards accepted</span></div>
          <p className="delivery-note">Food not included. Delivery in up to 48 hours.</p>
        </div>
        <section className="details-section"><h2>The details</h2><Details items={detailItems} defaultOpen="What’s included" /></section>
      </section>
      <section className="story-band"><p className="eyebrow">PULL UP A CHAIR</p><h2>Made for the ones<br />who set a good table</h2><p>Good food. Your favorite people. A little country charm. Make every get-together feel like a special occasion.</p></section>
      <Photo src={gathering.url} alt="Family gathered around a cowboy hat bowl at the dinner table" className="full-width-photo" />
      <section className="steps-section"><p className="eyebrow">FROM BOWL TO GOOD TIMES</p><h2>Three steps to a<br />country-style spread</h2><div className="step-list">{[
        { title: 'Fill', text: 'Salsa, queso or your favorite dip goes right in the crown.', icon: <Utensils size={19} /> },
        { title: 'Arrange', text: 'Pile chips, nuts or candy around the brim. Make it your own.', icon: <Sparkles size={19} /> },
        { title: 'Serve', text: 'Set it front and center. Let the good company dig in.', icon: <Heart size={19} /> },
      ].map((step, i) => <div className="step" key={step.title}><span className="step-icon">{step.icon}<small>{i + 1}</small></span><div><h3>{i + 1}. {step.title}</h3><p>{step.text}</p></div></div>)}</div><Photo src={centerpiece.url} alt="The cowboy hat bowl arranged as a generous country-style spread" /></section>
      <Photo src={family.url} alt="Sharing a warm evening and snacks with the family" className="full-width-photo second-lifestyle" />
      <section className="centerpiece-copy"><p className="eyebrow">A HAT FULL OF HAPPY</p><h2>A centerpiece<br />they’ll talk about</h2><p>For game night, a birthday dinner or a just-because get-together. It’s the little touch that turns snacks into a spread—and a thoughtful gift for your favorite host.</p></section>
      <section className="comparison-section"><h2>Not your ordinary bowl</h2><div className="comparison-card"><table><thead><tr><th><span className="sr-only">Features</span></th><th>Saddle<br />& Salsa</th><th>Regular<br />bowl</th></tr></thead><tbody>{['Western hat shape', 'Works as a table centerpiece', 'Holds food', 'Arrives in up to 48 hours'].map((row, i) => <tr key={row}><th scope="row">{row}</th><td><Check size={21} aria-label="Yes" /></td><td>{i === 2 ? <Check size={20} aria-label="Yes" /> : <X size={18} aria-label="No" />}</td></tr>)}</tbody></table></div></section>
      <section className="offer-section"><div className="offer-card"><span className="sale-pill">LIMITED-TIME DEAL</span><h2>Bundle up and save<br />for the whole crew</h2><p>One for your table. A few for your people.<br />More country charm, more savings.</p><div className="offer-countdown" data-testid="offer-countdown">{parts.map((part, i) => <div key={i}><strong>{part}</strong><span>{['HOURS', 'MINUTES', 'SECONDS'][i]}</span></div>)}</div><p className="ends-today">Sale ends today. Don’t leave your table waiting.</p><button className="button primary" onClick={shop}>Shop the sale<ArrowRight size={18} /></button></div></section>
      <section className="faq-section"><p className="eyebrow">GOOD QUESTIONS, STRAIGHT ANSWERS</p><h2>Questions, answered</h2><Details items={faqItems} /></section>
      <section className="email-band"><Star size={25} strokeWidth={1.4} /><h2>Get new colors<br />and deals first</h2><p>A little something good for your inbox.</p><form onSubmit={e => { e.preventDefault(); setEmailNotice(true); }}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} required /><button className="button subscribe" type="submit">Subscribe<ArrowRight size={17} /></button></form>{emailNotice && <p role="status" className="signup-notice">Email signup isn’t open yet. Your email hasn’t been saved.</p>}<small>Occasional emails. Unsubscribe any time.</small></section>
    </main>
    <footer className="store-footer"><Brand /><p className="footer-tagline">Country style for the table.</p><div className="footer-links"><div><h3>Quick links</h3><a href="#top">Home</a><a href="#buy-box" onClick={e => { e.preventDefault(); shop(); }}>Catalog</a><button onClick={() => setInfo('Contact')}>Contact</button></div><div><h3>Your order</h3><button onClick={() => setInfo('Search')}>Search</button><button onClick={() => setCartOpen(true)}>Your cart</button></div></div><div className="footer-bottom"><p>© 2026 Saddle & Salsa. All rights reserved.</p><button onClick={() => setInfo('Privacy policy')}>Privacy policy</button><div className="payment-icons" aria-label="Major cards accepted"><span>VISA</span><span>mastercard</span><span>AMEX</span><LockKeyhole size={16} /></div></div></footer>
    {!buyVisible && !cartOpen && <div className="sticky-cart"><div><strong>{selected.name}</strong><span>{money(selected.price)}</span></div><button className="button primary" onClick={addToCart}>Add to cart<ShoppingBag size={18} /></button></div>}
    <Drawer open={cartOpen} onOpenChange={setCartOpen} title={`Your cart (${itemCount})`}>
      {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={42} strokeWidth={1} /><h3>A little empty, partner.</h3><p>Let’s bring some country charm to your table.</p><button className="button primary" onClick={() => { setCartOpen(false); shop(); }}>Shop the bowl<ArrowRight size={18} /></button></div> : <><div className="cart-shipping"><Truck size={17} />Your order ships free.</div><div className="cart-items">{cart.map((item, i) => <div className="cart-item" key={`${item.color}-${item.bundleCount}`}><img src={bowl.url} alt="Cowboy Hat Serving Bowl, shown in orange" width={80} height={80} /><div className="cart-item-copy"><h3>Cowboy Hat Serving Bowl</h3><p>{item.color} · {item.bundleCount} {item.bundleCount === 1 ? 'Hat' : 'Hats'}</p><strong>{money(item.price * item.quantity)}</strong><div className="quantity-picker"><button aria-label={`Decrease ${item.color} ${item.bundleCount} hat bundle quantity`} onClick={() => changeQuantity(i, -1)}><Minus size={15} /></button><span aria-label="Bundle quantity">{item.quantity}</span><button aria-label={`Increase ${item.color} ${item.bundleCount} hat bundle quantity`} onClick={() => changeQuantity(i, 1)}><Plus size={15} /></button></div></div><button className="remove-item" aria-label={`Remove ${item.color} ${item.bundleCount} hat bundle`} onClick={() => setCart(items => items.filter((_, index) => index !== i))}><X size={17} /></button></div>)}</div><div className="cart-totals"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="cart-delivery">Free tracked shipping · Delivery in up to 48 hours</p><button className="button primary" onClick={() => { if (STRIPE_CHECKOUT_URL) window.location.href = STRIPE_CHECKOUT_URL; else setCheckoutNotice(true); }}><LockKeyhole size={18} />Checkout · {money(total)}<ArrowRight size={18} /></button>{checkoutNotice && <p role="status" className="checkout-notice">Checkout isn’t available yet. This store is waiting for a payment connection. You haven’t been charged.</p>}<button className="continue-shopping" onClick={() => setCartOpen(false)}>Continue shopping</button></>}
    </Drawer>
    <Drawer open={info !== null} onOpenChange={open => { if (!open) setInfo(null); }} title={info ?? ''}>
      {info === 'Contact' && <div className="info-copy"><p>Questions about your bowl or an order? Our customer-service email will be listed here before the store opens.</p><p>If your bowl arrives damaged, faulty or incorrect, we’ll put it right.</p></div>}
      {info === 'Search' && <div className="info-copy"><label htmlFor="search">Find your next table centerpiece</label><input id="search" type="search" placeholder="Search products" value={search} onChange={e => setSearch(e.target.value)} />{'cowboy hat serving bowl'.includes(search.trim().toLowerCase()) ? <button className="search-result" onClick={() => { setInfo(null); shop(); }}><img src={bowl.url} alt="Cowboy Hat Serving Bowl" width={68} height={68} /><span>Cowboy Hat Serving Bowl<strong>$97.00</strong></span><ArrowRight size={20} /></button> : <p role="status">No bowls found. Try “cowboy” or “bowl”.</p>}</div>}
      {info === 'Privacy policy' && <div className="info-copy"><p>This store is being prepared for launch. Checkout and email subscriptions are not connected, so this page does not collect payment details or save email signups.</p><p>Cart selections are held only while this page is open. The daily countdown uses your device’s local time and does not use cookies or browser storage.</p><p>A complete privacy policy and customer-service contact will be available before purchases open.</p></div>}
    </Drawer>
  </div>;
}
