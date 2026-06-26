"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import HomeProducts from "@/components/shared/home-products";

const HomePage = () => {
  const [currency, setCurrency] = useState("USD");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const revealEls = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));

    const statEls = document.querySelectorAll<HTMLElement>(".stats-strip strong");
    const formatStat = (val: number, format: string, suffix: string) => {
      if (format === "millions") return (val / 1000000).toFixed(1) + "M";
      return val.toLocaleString() + suffix;
    };
    const statIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const target = parseInt(el.dataset.target || "0", 10);
          const suffix = el.dataset.suffix || "";
          const format = el.dataset.format || "";
          const duration = 1100;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = formatStat(Math.floor(target * eased), format, suffix);
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          statIO.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    statEls.forEach((el) => statIO.observe(el));

    return () => {
      io.disconnect();
      statIO.disconnect();
    };
  }, [mounted]);

  const rates: Record<string, number> = { USD: 1, NGN: 1550, GHS: 15.4, KES: 129, ZAR: 18.2, EUR: 0.93 };
  const symbols: Record<string, string> = { USD: "$", NGN: "₦", GHS: "₵", KES: "KSh ", ZAR: "R ", EUR: "€" };
  const wholeCurrencies = ["NGN", "KES"];

  const handleCurrencyChange = (code: string) => {
    setCurrency(code);
    const priceEls = document.querySelectorAll<HTMLElement>(".price-amount");
    priceEls.forEach((el) => {
      const usd = parseFloat(el.dataset.usd || "0");
      const converted = usd * rates[code];
      const formatted = wholeCurrencies.includes(code)
        ? Math.round(converted).toLocaleString()
        : converted.toFixed(2);
      el.textContent = symbols[code] + formatted;
      const alt = el.parentElement?.querySelector<HTMLElement>(".alt-price");
      if (alt) {
        alt.textContent =
          code === "USD"
            ? "Switch currency above"
            : `≈ $${usd.toFixed(2)} USD`;
      }
    });
  };

  if (!mounted) return null;

  return (
    <div>
      {/* HERO */}
      <section className="landing-container" style={{ paddingTop: 88, paddingBottom: 64 }}>
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="eyebrow">Pan-African Commerce</span>
            <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.4rem)] leading-[1.04] my-[18px]">
              Africa trades<br />
              as <span className="text-[color:var(--color-exobe-red)]">one</span> market.
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-[480px] mb-8">
              Buy from verified vendors in any of the continent&apos;s 54 markets, pay in your own currency, and get it delivered — wherever you are.
            </p>
            <div className="flex gap-4 mb-12 flex-wrap">
              <Link href="/search" className="btn-landing btn-landing-primary">
                Start shopping
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
              <Link href="/sell" className="btn-landing btn-landing-outline">
                Sell on eXobe
              </Link>
            </div>
            <div className="flex gap-8 flex-wrap">
              <div><strong className="font-mono text-lg font-semibold">54</strong><span className="block text-xs text-muted-foreground">Markets connected</span></div>
              <div><strong className="font-mono text-lg font-semibold">12.4K+</strong><span className="block text-xs text-muted-foreground">Verified vendors</span></div>
              <div><strong className="font-mono text-lg font-semibold">6</strong><span className="block text-xs text-muted-foreground">Settlement currencies</span></div>
            </div>
          </div>

          <div className="reveal">
            <svg viewBox="0 0 360 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-full h-auto">
              <defs>
                <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="4" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <polygon points="70,8 140,4 190,18 230,10 260,35 290,55 305,80 288,95 300,110 330,150 352,175 340,195 310,190 320,230 305,270 290,310 270,345 250,380 225,395 205,370 190,340 165,355 140,330 120,300 130,260 110,225 90,235 65,210 45,175 30,140 45,110 35,80 50,55 40,30"
                fill="rgba(220,20,60,0.05)" stroke="hsl(var(--border))" strokeWidth="1.4" />
              <path d="M75,42 L228,332" className="route-line" />
              <path d="M75,42 L292,72" className="route-line" />
              <path d="M292,72 L308,162" className="route-line" />
              <path d="M90,232 L292,232" className="route-line" />
              <path d="M292,232 L228,332" className="route-line" />
              <path d="M90,232 L228,332" className="route-line" />
              <path d="M228,332 L224,386" className="route-line" />
              <g filter="url(#glow)">
                <circle cx="75" cy="42" r="3.4" className="route-pulse" />
                <circle cx="292" cy="72" r="3.4" className="route-pulse" />
                <circle cx="308" cy="162" r="3.4" className="route-pulse" />
                <circle cx="90" cy="232" r="3.4" className="route-pulse" />
                <circle cx="292" cy="232" r="3.4" className="route-pulse" />
                <circle cx="228" cy="332" r="3.4" className="route-pulse" />
                <circle cx="224" cy="386" r="3.4" className="route-pulse" />
              </g>
              <text x="84" y="38" className="node-label">CASABLANCA</text>
              <text x="301" y="68" className="node-label">CAIRO</text>
              <text x="316" y="158" className="node-label">ADDIS ABABA</text>
              <text x="40" y="228" className="node-label">LAGOS</text>
              <text x="252" y="228" className="node-label">NAIROBI</text>
              <text x="186" y="328" className="node-label">JOHANNESBURG</text>
              <text x="190" y="402" className="node-label">CAPE TOWN</text>
              <circle r="3" className="route-pulse"><animateMotion dur="3.4s" repeatCount="indefinite" path="M75,42 L228,332" /></circle>
              <circle r="3" className="route-pulse"><animateMotion dur="2.6s" repeatCount="indefinite" begin="0.6s" path="M90,232 L292,232" /></circle>
              <circle r="3" className="route-pulse"><animateMotion dur="2.9s" repeatCount="indefinite" begin="1.2s" path="M292,232 L228,332" /></circle>
            </svg>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="full-width border-t border-b border-border bg-card overflow-hidden">
        <div className="marquee-track">
          <span><b className="text-foreground font-semibold">Nigeria</b><span className="text-muted-foreground"> · NGN</span></span>
          <span><b className="text-foreground font-semibold">Ghana</b><span className="text-muted-foreground"> · GHS</span></span>
          <span><b className="text-foreground font-semibold">Kenya</b><span className="text-muted-foreground"> · KES</span></span>
          <span><b className="text-foreground font-semibold">South Africa</b><span className="text-muted-foreground"> · ZAR</span></span>
          <span><b className="text-foreground font-semibold">Egypt</b><span className="text-muted-foreground"> · EGP</span></span>
          <span><b className="text-foreground font-semibold">Rwanda</b><span className="text-muted-foreground"> · RWF</span></span>
          <span><b className="text-foreground font-semibold">Morocco</b><span className="text-muted-foreground"> · MAD</span></span>
          <span><b className="text-foreground font-semibold">Tanzania</b><span className="text-muted-foreground"> · TZS</span></span>
          <span><b className="text-foreground font-semibold">Nigeria</b><span className="text-muted-foreground"> · NGN</span></span>
          <span><b className="text-foreground font-semibold">Ghana</b><span className="text-muted-foreground"> · GHS</span></span>
          <span><b className="text-foreground font-semibold">Kenya</b><span className="text-muted-foreground"> · KES</span></span>
          <span><b className="text-foreground font-semibold">South Africa</b><span className="text-muted-foreground"> · ZAR</span></span>
          <span><b className="text-foreground font-semibold">Egypt</b><span className="text-muted-foreground"> · EGP</span></span>
          <span><b className="text-foreground font-semibold">Rwanda</b><span className="text-muted-foreground"> · RWF</span></span>
          <span><b className="text-foreground font-semibold">Morocco</b><span className="text-muted-foreground"> · MAD</span></span>
          <span><b className="text-foreground font-semibold">Tanzania</b><span className="text-muted-foreground"> · TZS</span></span>
        </div>
      </div>

      {/* CATEGORIES */}
      <section id="categories" className="landing-container" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="flex justify-between items-end gap-6 mb-12 flex-wrap reveal">
          <div>
            <span className="eyebrow">Browse</span>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] mt-4 max-w-[560px]">
              Six categories.<br />Every region.
            </h2>
          </div>
          <p className="text-muted-foreground max-w-[380px] text-sm leading-relaxed">
            From Ankara prints in Accra to single-origin coffee in Kigali — find what&apos;s made across the continent.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Link href="/search?category=fashion-apparel" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 4a2 2 0 1 0-2 2"/><path d="M12 6l9 6-2 2-7-4-7 4-2-2 9-6Z"/><path d="M5 16h14l-1 4H6l-1-4Z"/></svg>
            <h3>Fashion &amp; Textiles</h3>
            <p>Ankara, kente, beadwork, ready-to-wear</p>
          </Link>
          <Link href="/search?category=beauty-personal-care" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2c3 4 6 7.2 6 11a6 6 0 1 1-12 0c0-3.8 3-7 6-11Z"/></svg>
            <h3>Beauty &amp; Wellness</h3>
            <p>Shea, black soap, natural haircare</p>
          </Link>
          <Link href="/search?category=electronics" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>
            <h3>Tech &amp; Gadgets</h3>
            <p>Phones, accessories, smart devices</p>
          </Link>
          <Link href="/search?category=home-garden" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>
            <h3>Home &amp; Living</h3>
            <p>Furniture, décor, kitchenware</p>
          </Link>
          <Link href="/search?category=food-beverages" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3h8l2 5-2 13H8L6 8Z"/><path d="M9 3c0 2 1.3 3 3 3s3-1 3-3"/></svg>
            <h3>Food &amp; Beverage</h3>
            <p>Spices, coffee, snacks, drinks</p>
          </Link>
          <Link href="/categories" className="cat-card reveal">
            <svg className="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 1.6-1.6.6-2.4-1-.8-.5-2.6 1-2.6h2.6A4.8 4.8 0 0 0 21 11.2C21 6.7 17 3 12 3Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="10" r="1"/></svg>
            <h3>Art &amp; Crafts</h3>
            <p>Sculpture, prints, handmade goods</p>
          </Link>
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="landing-container" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="flex justify-between items-end gap-6 mb-12 flex-wrap reveal">
          <div>
            <span className="eyebrow">Trending now</span>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] mt-4 max-w-[560px]">
              Picked from vendors<br />across the continent.
            </h2>
          </div>
          <div className="flex flex-col items-end gap-2">
            <p className="text-muted-foreground max-w-[380px] text-sm leading-relaxed">
              Prices shown in USD. Switch currency below.
            </p>
            <select
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="bg-card border border-border text-foreground font-mono text-xs rounded px-2.5 py-1.5 outline-none"
              aria-label="Select currency"
            >
              <option value="USD">USD $</option>
              <option value="NGN">NGN ₦</option>
              <option value="GHS">GHS ₵</option>
              <option value="KES">KES KSh</option>
              <option value="ZAR">ZAR R</option>
              <option value="EUR">EUR €</option>
            </select>
          </div>
        </div>

        <HomeProducts />
      </section>

      {/* VENDOR CTA */}
      <section id="sell" className="landing-container" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="vendor-cta reveal">
          <div>
            <span className="eyebrow">For vendors</span>
            <h2 className="font-display text-[clamp(1.8rem,3vw,2.4rem)] mb-[18px]">
              Your storefront.<br />Every market in Africa.
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-7 max-w-[420px]">
              List once, sell everywhere eXobe operates. Settlement, shipping zones, and pricing guidance are built around how trade actually moves across the continent.
            </p>
            <Link href="/sell" className="btn-landing btn-landing-primary">Apply to sell</Link>
          </div>
          <div className="flex flex-col gap-[18px]">
            <div className="feature-row">
              <div className="f-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19V10M12 19V4M20 19v-7"/></svg></div>
              <div><h4>Real-time analytics</h4><p>Track sales, traffic, and stock across every region you ship to.</p></div>
            </div>
            <div className="feature-row">
              <div className="f-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v3M12 18v3M5 5l2 2M17 17l2 2M3 12h3M18 12h3M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="4"/></svg></div>
              <div><h4>AI pricing assistant</h4><p>Suggested prices based on local demand, not guesswork.</p></div>
            </div>
            <div className="feature-row">
              <div className="f-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20"/></svg></div>
              <div><h4>Get paid in your currency</h4><p>Settle in Naira, Cedis, Shillings, Rand, or Dollars.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <div className="full-width stats-strip">
        <div className="stat-cell reveal"><strong data-target="12400" data-suffix="+">0</strong><span>Active vendors</span></div>
        <div className="stat-cell reveal"><strong data-target="54" data-suffix="">0</strong><span>Countries served</span></div>
        <div className="stat-cell reveal"><strong data-target="6" data-suffix="">0</strong><span>Settlement currencies</span></div>
        <div className="stat-cell reveal"><strong data-target="2100000" data-suffix="" data-format="millions">0</strong><span>Orders delivered</span></div>
      </div>

      {/* TESTIMONIALS */}
      <section id="stories" className="landing-container" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="mb-12 reveal">
          <span className="eyebrow">From the marketplace</span>
          <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] mt-4">
            Trade, told<br />by the people doing it.
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="testi-card reveal">
            <p className="quote">&ldquo;I started with twelve products from my kitchen in Kumasi. Eighteen months later I ship to nine countries.&rdquo;</p>
            <div className="testi-who">
              <div className="testi-avatar">AK</div>
              <div><strong>Adwoa K.</strong><span>Textile vendor, Ghana</span></div>
            </div>
          </div>
          <div className="testi-card reveal">
            <p className="quote">&ldquo;Checkout in cedis, delivery to my door in Accra in four days. I stopped ordering from overseas.&rdquo;</p>
            <div className="testi-who">
              <div className="testi-avatar">KB</div>
              <div><strong>Kwame B.</strong><span>Buyer, Ghana</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="landing-container" style={{ paddingBottom: 96 }}>
        <div className="newsletter-card reveal">
          <h2 className="font-display">Get new vendor drops, first.</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const btn = e.currentTarget.querySelector("button");
              if (btn) btn.textContent = "Subscribed ✓";
            }}
            className="flex gap-2.5 flex-wrap"
          >
            <input
              type="email"
              placeholder="you@email.com"
              required
              aria-label="Email address"
              className="bg-background border border-border rounded-[10px] px-4 py-3 text-foreground font-body outline-none min-w-[240px]"
            />
            <button type="submit" className="btn-landing btn-landing-primary">Subscribe</button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
