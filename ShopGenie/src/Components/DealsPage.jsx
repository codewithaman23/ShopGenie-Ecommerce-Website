import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./DealsPage.css";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Flame,
  Zap,
  Copy,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Percent,
} from "lucide-react";

const COUPONS = [
  {
    code: "GENIE500",
    title: "Flat ₹500 Off",
    desc: "Valid on your first curated order above ₹2,499 across all brands.",
    tag: "NEW MEMBER",
  },
  {
    code: "FLASH30",
    title: "Extra 30% Off",
    desc: "Applicable on Nike, Adidas, Puma & Zara seasonal drops.",
    tag: "SEASONAL",
  },
  {
    code: "TECH2000",
    title: "Up to ₹2,000 Cashback",
    desc: "Instant UPI & HDFC/ICICI card discount on Samsung & Sony.",
    tag: "BANK OFFER",
  },
];

const DEAL_CAMPAIGNS = [
  {
    badge: "UP TO 60% OFF",
    title: "Winter ’26 Streetwear & Footwear",
    desc: "Save big on flagship runners, heavyweight hoodies, and everyday denim from Nike, Adidas, Levi's & Zara.",
    cta: "Explore Fashion Deals",
    targetBrand: "nike",
    accent: "linear-gradient(135deg, #0b1021 0%, #312e81 100%)",
  },
  {
    badge: "NO-COST EMI + CASHBACK",
    title: "Flagship Audio & Smart Tech",
    desc: "Upgrade your setup with noise-cancelling headphones, Galaxy AI phones, and 4K displays from Sony & Samsung.",
    cta: "Explore Tech Deals",
    targetBrand: "samsung",
    accent: "linear-gradient(135deg, #17214d 0%, #1e40af 100%)",
  },
];

export default function DealsPage({ onBackToHome, onNavigate }) {
  const rootRef = useRef(null);
  const badgeRef = useRef(null);
  const titleLinesRef = useRef([]);
  const subRef = useRef(null);
  const ctaRef = useRef(null);
  const heroVisualRef = useRef(null);
  const floatBadgesRef = useRef([]);
  const cardsRef = useRef([]);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Continuous ambient float on hero portrait & deal badges
      if (heroVisualRef.current) {
        gsap.to(heroVisualRef.current, {
          y: -8,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      floatBadgesRef.current.forEach((el, idx) => {
        if (!el) return;
        gsap.to(el, {
          y: idx % 2 === 0 ? -10 : 10,
          duration: 1.9 + idx * 0.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      const tl = gsap.timeline();

      tl.fromTo(
        badgeRef.current,
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }
      )
        .fromTo(
          titleLinesRef.current,
          { y: 48, opacity: 0, skewY: 2 },
          {
            y: 0,
            opacity: 1,
            skewY: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power4.out",
          },
          "-=0.25"
        )
        .fromTo(
          subRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" },
          "-=0.35"
        )
        .fromTo(
          ctaRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.4)" },
          "-=0.3"
        )
        .fromTo(
          heroVisualRef.current,
          { x: 40, opacity: 0, scale: 0.94 },
          { x: 0, opacity: 1, scale: 1, duration: 0.75, ease: "power3.out" },
          "-=0.55"
        )
        .fromTo(
          floatBadgesRef.current,
          { scale: 0.6, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, stagger: 0.1, ease: "back.out(1.6)" },
          "-=0.35"
        )
        .fromTo(
          cardsRef.current,
          { y: 28, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.1,
            ease: "power3.out",
          },
          "-=0.2"
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleSmoothNavigate = (page, category = "All Categories", brand = "all", storeBrand = "nike") => {
    gsap.to(rootRef.current, {
      opacity: 0,
      y: -10,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        onNavigate?.(page, category, brand, storeBrand);
      },
    });
  };

  const handleScrollToCoupons = (e) => {
    e.preventDefault();
    document.getElementById("dp-coupons")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="dp-root" ref={rootRef}>
      {/* 1. GSAP ANIMATED HERO BANNER */}
      <section className="dp-hero">
        <div className="dp-orb dp-orb-1" />
        <div className="dp-orb dp-orb-2" />

        <div className="dp-container dp-hero-inner dp-hero-grid">
          <div className="dp-hero-left">
            <div className="dp-hero-top" ref={badgeRef}>
              <button type="button" className="dp-back-btn" onClick={onBackToHome}>
                <ArrowLeft size={16} /> Back to Home
              </button>
              <span className="dp-badge">
                <Flame size={14} color="#fbbf24" /> Season Flash Sale Live
              </span>
            </div>

            <h1 className="dp-hero-title">
              <span className="dp-line-mask">
                <span className="dp-line" ref={(el) => (titleLinesRef.current[0] = el)}>
                  Unbeatable Offers,
                </span>
              </span>
              <span className="dp-line-mask">
                <span className="dp-line dp-highlight" ref={(el) => (titleLinesRef.current[1] = el)}>
                  Curated Just For You.
                </span>
              </span>
            </h1>

            <p className="dp-hero-sub" ref={subRef}>
              Unlock verified brand markdowns, instant bank cashbacks, and members-only promo codes
              across ShopGenie&rsquo;s flagship partners.
            </p>

            <div className="dp-hero-actions" ref={ctaRef}>
              <button
                type="button"
                className="dp-cta-primary"
                onClick={() => handleSmoothNavigate("category")}
              >
                <span>Browse Categories</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="dp-cta-ghost"
                onClick={handleScrollToCoupons}
              >
                <Percent size={15} /> View Promo Codes
              </button>
            </div>
          </div>

          {/* Right Column: Realistic Pointing Model + Floating Animated Deal Badges */}
          <div className="dp-hero-right">
            <div className="dp-hero-visual" ref={heroVisualRef}>
              <div className="dp-visual-glow" />
              <img
                src="/images/deals-girl.jpg"
                alt="ShopGenie Deals Ambassador pointing at offers"
                className="dp-hero-girl-img"
              />
              <div
                className="dp-float-tag dp-tag-1"
                ref={(el) => (floatBadgesRef.current[0] = el)}
              >
                🔥 Up to 60% Off
              </div>
              <div
                className="dp-float-tag dp-tag-2"
                ref={(el) => (floatBadgesRef.current[1] = el)}
              >
                ⚡ Flash Deals Live
              </div>
              <div
                className="dp-float-tag dp-tag-3"
                ref={(el) => (floatBadgesRef.current[2] = el)}
              >
                ✨ Verified Brands
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAMPAIGN HIGHLIGHT BANNERS */}
      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-campaigns-grid">
            {DEAL_CAMPAIGNS.map((camp, idx) => (
              <div
                key={camp.title}
                ref={(el) => (cardsRef.current[idx] = el)}
                className="dp-campaign-card"
                style={{ background: camp.accent }}
              >
                <span className="dp-camp-badge">{camp.badge}</span>
                <h2>{camp.title}</h2>
                <p>{camp.desc}</p>
                <button
                  type="button"
                  onClick={() =>
                    handleSmoothNavigate("brand-store", "All Categories", "all", camp.targetBrand)
                  }
                >
                  <span>{camp.cta}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. EXCLUSIVE PROMO & COUPON CODES */}
      <section id="dp-coupons" className="dp-section dp-section-white">
        <div className="dp-container">
          <div className="dp-sec-head">
            <span className="dp-eyebrow">Extra Savings</span>
            <h2>Exclusive Promo &amp; Bank Codes</h2>
            <p>Tap any code below to copy and apply at checkout.</p>
          </div>

          <div className="dp-coupons-grid">
            {COUPONS.map((c, idx) => {
              const isCopied = copiedCode === c.code;
              return (
                <div
                  key={c.code}
                  ref={(el) => (cardsRef.current[2 + idx] = el)}
                  className="dp-coupon-card"
                >
                  <div className="dp-coupon-top">
                    <span className="dp-coupon-tag">{c.tag}</span>
                    <Sparkles size={16} color="#ff5a14" />
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                  <div className="dp-coupon-bar">
                    <code>{c.code}</code>
                    <button
                      type="button"
                      className={isCopied ? "is-copied" : ""}
                      onClick={() => handleCopyCoupon(c.code)}
                    >
                      {isCopied ? (
                        <>
                          <Check size={14} /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy Code
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. E-COMMERCE DEAL GUARANTEES */}
      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-perks-grid">
            <div className="dp-perk-card">
              <Zap size={22} color="#ff5a14" />
              <h4>Flash Price Match</h4>
              <p>Verified markdowns directly from official brand partners.</p>
            </div>
            <div className="dp-perk-card">
              <CreditCard size={22} color="#4f46e5" />
              <h4>Instant UPI &amp; Card Cashback</h4>
              <p>Extra 10% instant savings on leading bank cards &amp; UPI.</p>
            </div>
            <div className="dp-perk-card">
              <Truck size={22} color="#059669" />
              <h4>Free Express Shipping</h4>
              <p>Complimentary metro delivery on orders above ₹999.</p>
            </div>
            <div className="dp-perk-card">
              <RotateCcw size={22} color="#0f172a" />
              <h4>14-Day Easy Returns</h4>
              <p>Hassle-free doorstep pickup even on discounted items.</p>
            </div>
          </div>

          <div className="dp-bottom-trust">
            <ShieldCheck size={18} color="#059669" />
            <span>Every deal on ShopGenie is backed by our 100% Authenticity Guarantee.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
