"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Baby, BadgePercent, Check, ChevronDown, ChevronRight, Clock3,
  Heart, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, ShoppingCart,
  Sparkles, Star, Truck, X, Gift, Shirt, Footprints, Blocks, Backpack,
} from "lucide-react";

type Product = {
  id: string | number; name: string; category: string; price: number; oldPrice?: number;
  rating: number; reviews: number; image: string; tag?: string; color: string;
};

const products: Product[] = [
  { id:1, name:"Little Explorer 2-Piece Outfit", category:"Clothing", price:12500, oldPrice:16500, rating:4.9, reviews:124, image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85", tag:"BESTSELLER", color:"#fce8df" },
  { id:2, name:"Everyday Mini Sneakers", category:"Shoes", price:18900, oldPrice:24000, rating:4.8, reviews:86, image:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=85", tag:"-21%", color:"#e7eef9" },
  { id:3, name:"Cuddly Bunny Soft Toy", category:"Toys", price:8500, rating:5.0, reviews:203, image:"https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=700&q=85", tag:"LOVED", color:"#f8edda" },
  { id:4, name:"Rainbow Day Out Dress", category:"Clothing", price:14900, oldPrice:19500, rating:4.7, reviews:58, image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85", color:"#f7e6ec" },
  { id:5, name:"Colour Pop Building Blocks", category:"Toys", price:11200, rating:4.9, reviews:92, image:"https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=700&q=85", tag:"NEW", color:"#e8f1e6" },
  { id:6, name:"Tiny Steps Everyday Sandals", category:"Shoes", price:9800, oldPrice:12500, rating:4.6, reviews:41, image:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=85", color:"#f5eadc" },
  { id:7, name:"My First Day School Backpack", category:"School", price:13500, rating:4.8, reviews:77, image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85", tag:"JUST IN", color:"#e8eafa" },
  { id:8, name:"Baby Comfort Gift Set", category:"Baby", price:16500, oldPrice:21000, rating:4.9, reviews:111, image:"https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=85", color:"#f8e9e4" },
];

const categories = [
  { name:"All goodies", icon:Sparkles, color:"#fff0df" },
  { name:"Clothing", icon:Shirt, color:"#fce5eb" },
  { name:"Shoes", icon:Footprints, color:"#e6edff" },
  { name:"Toys", icon:Blocks, color:"#e6f5e8" },
  { name:"School", icon:Backpack, color:"#f2eaff" },
  { name:"Baby", icon:Baby, color:"#fff2d9" },
];

const money = (amount: number) => "₦" + amount.toLocaleString("en-NG");

export default function Home() {
  const [catalogue, setCatalogue] = useState<Product[]>(products);
  const [category, setCategory] = useState("All goodies");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<(string | number)[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem("ee-kiddies-cart") || "{}"); setCart(saved); } catch {}
    fetch("/api/products").then(r => r.json()).then(data => { if (Array.isArray(data.products) && data.products.length) setCatalogue(data.products.map((p: any) => ({ id:p.id, name:p.name, category:p.category, price:p.price, oldPrice:p.oldPrice, rating:p.rating ?? 5, reviews:p.reviews ?? 0, image:p.image, tag:p.tag, color:p.color ?? "#fce8df" }))); }).catch(() => {});
  }, []);
  useEffect(() => { localStorage.setItem("ee-kiddies-cart", JSON.stringify(cart)); }, [cart]);

  const visibleProducts = useMemo(() => catalogue.filter((p) =>
    (category === "All goodies" || p.category === category) &&
    p.name.toLowerCase().includes(query.toLowerCase())
  ), [catalogue, category, query]);

  const cartCount = Object.values(cart).reduce((sum, n) => sum + n, 0);
  const cartTotal = catalogue.reduce((sum, p) => sum + p.price * (cart[String(p.id)] || 0), 0);
  const addToCart = (id: string | number) => {
    setCart((current) => ({ ...current, [String(id)]: (current[String(id)] || 0) + 1 }));
    setNotice("Added to your bag!");
    window.setTimeout(() => setNotice(""), 2200);
  };
  const toggleWish = (id: string | number) => setWishlist((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);

  return (
    <main>
      <div className="top-strip"><span>✨ Little things, BIG happiness!</span><span className="top-right">Enjoy sweet deals on your little one's favourites <b>♡</b></span></div>
      <header className="header">
        <a className="brand" href="#" aria-label="E and E Kiddies Store home"><span className="brand-mark">E<span>&</span>E</span><span className="brand-copy">kiddies <b>STORE</b></span></a>
        <div className="search-wrap"><Search size={19}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for cute outfits, toys, shoes..." aria-label="Search products"/><button onClick={() => setCategory("All goodies")}>Search</button></div>
        <div className="header-actions">
          <button className="icon-action wishlist-head" onClick={() => setNotice(wishlist.length ? wishlist.length + " item(s) in your wishlist" : "Your wishlist is waiting for a little love")}><Heart/><span>Wishlist</span><i>{wishlist.length}</i></button>
          <button className="icon-action" onClick={() => { window.location.href = "/account/orders"; }}><ShoppingBag/><span>Account</span></button>
          <button className="icon-action cart-head" onClick={() => setCartOpen(true)}><ShoppingBag/><span>My bag</span><i>{cartCount}</i></button>
          <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>
      <nav className={"nav " + (mobileOpen ? "nav-open" : "")}>
        <div className="nav-inner"><a className="nav-active" href="#shop">Shop all</a><a href="#shop" onClick={() => setCategory("Clothing")}>Clothing</a><a href="#shop" onClick={() => setCategory("Shoes")}>Shoes & sandals</a><a href="#shop" onClick={() => setCategory("Toys")}>Toys & play</a><a href="#shop" onClick={() => setCategory("Baby")}>Baby essentials</a><a href="#shop" onClick={() => setCategory("School")}>School corner</a><a className="nav-deal" href="#shop"><BadgePercent size={16}/> Hot deals</a><span className="nav-help">Need help? <b>We're happy to help!</b></span></div>
      </nav>

      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> THE HAPPY PLACE FOR LITTLE ONES</div><h1>Little styles.<br/><em>Big</em> personalities.</h1><p>From first steps to big adventures, find all the little things that make growing up magical.</p><a className="primary-btn" href="#shop">Explore the collection <ArrowRight size={17}/></a><div className="hero-trust"><span><Check size={14}/> Lovely finds</span><span><Check size={14}/> Great prices</span><span><Check size={14}/> Made for smiles</span></div></div>
        <div className="hero-art"><div className="hero-photo"></div><div className="floating-note"><span>♡</span><div><b>Made for little joys</b><small>Big smiles start here</small></div></div><div className="sunburst">OH<br/>SO<br/>CUTE!</div><div className="hero-doodle">✳</div></div>
      </section>

      <section className="benefits"><div><Truck/><span><b>Delivery made easy</b><small>To your doorstep</small></span></div><div><ShieldCheck/><span><b>Shop with confidence</b><small>Carefully picked goodies</small></span></div><div><BadgePercent/><span><b>Lovely little prices</b><small>Deals worth smiling for</small></span></div><div><Gift/><span><b>Perfect little gifts</b><small>For every special moment</small></span></div></section>

      <section className="category-section" id="shop"><div className="section-heading"><div><span className="kicker">A LITTLE SOMETHING FOR EVERYONE</span><h2>Shop by category <span>♡</span></h2></div><p>All the good stuff, in one happy place.</p></div><div className="category-list">{categories.map((item) => { const Icon = item.icon; return <button key={item.name} className={"category-pill " + (category === item.name ? "selected" : "")} onClick={() => setCategory(item.name)}><span style={{background:item.color}}><Icon size={25}/></span><b>{item.name}</b><ChevronRight size={15}/></button>; })}</div></section>

      <section className="products-section"><div className="section-heading product-heading"><div><span className="kicker">HANDPICKED WITH LOVE</span><h2>{category === "All goodies" ? "Little favourites" : category + " favourites"} <span>✦</span></h2></div><button className="text-link" onClick={() => {setCategory("All goodies");setQuery("");}}>View all goodies <ArrowRight size={16}/></button></div>
        {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((p) => <article className="product-card" key={p.id}><div className="product-image" style={{background:p.color}}><img src={p.image} alt={p.name}/>{p.tag && <span className="product-tag">{p.tag}</span>}<button className={"wish-btn " + (wishlist.includes(p.id) ? "wished" : "")} onClick={() => toggleWish(p.id)} aria-label="Add to wishlist"><Heart size={18} fill={wishlist.includes(p.id) ? "currentColor" : "none"}/></button></div><div className="product-info"><div className="product-category">{p.category}</div><h3>{p.name}</h3><div className="rating"><Star size={13} fill="currentColor"/><b>{p.rating.toFixed(1)}</b><span>({p.reviews})</span></div><div className="price-row"><div><b>{money(p.price)}</b>{p.oldPrice && <del>{money(p.oldPrice)}</del>}</div><button onClick={() => addToCart(p.id)} aria-label={"Add " + p.name + " to bag"}><Plus size={19}/></button></div></div></article>)}</div> : <div className="empty-state"><Search size={30}/><h3>No little treasures found</h3><p>Try another search or browse all our goodies.</p><button className="primary-btn" onClick={() => {setQuery("");setCategory("All goodies");}}>Show all products</button></div>}
      </section>

      <section className="promo"><div className="promo-spark">✳</div><div className="promo-copy"><span>THE JOY OF GIVING</span><h2>Little gifts.<br/>Lifetime memories.</h2><p>Find something special for birthdays, baby showers and every just-because moment.</p><a href="#shop">Find a little gift <ArrowRight size={16}/></a></div><div className="promo-image"></div><div className="promo-sticker">A LITTLE<br/>LOVE IN<br/>EVERY BOX ♡</div></section>

      <section className="newsletter"><div className="newsletter-icon">♡</div><div><span className="kicker">A LITTLE NOTE FROM US</span><h2>Let's make growing up sweeter.</h2><p>Follow along for new arrivals, happy deals and lots of kiddie inspiration.</p></div><a href="#shop" className="newsletter-btn">Explore the store <ArrowRight size={16}/></a></section>

      <footer className="footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#"><span className="brand-mark">E<span>&</span>E</span><span className="brand-copy">kiddies <b>STORE</b></span></a><p>For every tiny trendsetter, curious explorer and little dreamer. Here's to making childhood even more colourful.</p><div className="socials"><span>ig</span><span>f</span><span>♡</span></div></div><div><h4>LET'S EXPLORE</h4><a href="#shop">Shop all</a><a href="#shop" onClick={() => setCategory("Clothing")}>Clothing</a><a href="#shop" onClick={() => setCategory("Toys")}>Toys & play</a><a href="#shop" onClick={() => setCategory("Baby")}>Baby essentials</a></div><div><h4>HERE TO HELP</h4><a href="#shop">Contact us</a><a href="#shop">Delivery information</a><a href="#shop">Returns & exchanges</a><a href="#shop">FAQs</a></div><div className="footer-note"><span>THANK YOU FOR STOPPING BY!</span><div>♡</div><p>Sending a little happiness your way.</p></div></div><div className="footer-bottom"><span>© 2026 E & E Kiddies Store. Made with love for little ones.</span><span>Little styles. Big smiles. ♡</span></div></footer>

      {notice && <div className="toast"><Check size={17}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(e) => e.stopPropagation()}><div className="drawer-head"><div><span className="kicker">YOUR LITTLE FINDS</span><h2>Shopping bag ({cartCount})</h2></div><button onClick={() => setCartOpen(false)} aria-label="Close bag"><X/></button></div>{cartCount === 0 ? <div className="cart-empty"><ShoppingBag size={42}/><h3>Your bag is feeling lonely</h3><p>Let's fill it with a few lovely things!</p><button className="primary-btn" onClick={() => setCartOpen(false)}>Start exploring</button></div> : <><div className="cart-items">{catalogue.filter((p) => cart[String(p.id)]).map((p) => <div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div className="cart-item-info"><b>{p.name}</b><strong>{money(p.price)}</strong><div className="quantity"><button onClick={() => setCart((c) => ({...c,[String(p.id)]:Math.max(0,(c[String(p.id)]||0)-1)}))}><Minus size={13}/></button><span>{cart[String(p.id)]}</span><button onClick={() => addToCart(p.id)}><Plus size={13}/></button></div></div></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(cartTotal)}</b></div><small>Delivery fees are calculated at checkout.</small><button className="checkout-btn" onClick={() => { window.location.href = "/checkout"; }}>Continue to checkout <ArrowRight size={17}/></button><button className="continue-btn" onClick={() => setCartOpen(false)}>Continue shopping</button></div></>}</aside></div>}
    </main>
  );
}
