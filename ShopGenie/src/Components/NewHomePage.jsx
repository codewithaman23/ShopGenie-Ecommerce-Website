import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Zap,
  RotateCcw,
  ShieldCheck,
  Star,
  Plus,
  Check,
  Flame,
  Pause,
  Play,
  Headphones,
  LampDesk,
  Briefcase,
  Footprints,
  ChevronRight,
  Heart,
  Bot,
} from "lucide-react";
import TopBrands from "./TopBrands.jsx";
import { BRAND_STORE_PRODUCTS } from "../data/brandStoresData.js";
import "./NewHomePage.css";

const HERO_CAMPAIGNS = [
  {
    id: "nike",
    brand: "Nike",
    eyebrow: "ATHLETIC PERFORMANCE",
    headline: "Engineered for Motion",
    subline: "240+ Verified Footwear & Streetwear Drops",
    image: "/images/nike-spotlight.avif",
  },
  {
    id: "zara",
    brand: "Zara",
    eyebrow: "WINTER '26 RUNWAY",
    headline: "Modern Architectural Tailoring",
    subline: "Sculptural Outerwear & Seasonal Statements",
    image: "/images/zara-spotlight.jpg",
  },
  {
    id: "sony",
    brand: "Sony",
    eyebrow: "ACOUSTIC FLAGSHIPS",
    headline: "Pure Spatial Silence",
    subline: "Studio ANC Audio & Bravia OLED Visuals",
    image: "/images/sony-spotlight.avif",
  },
  {
    id: "samsung",
    brand: "Samsung",
    eyebrow: "GALAXY AI ECOSYSTEM",
    headline: "Next-Gen Smart Living",
    subline: "Flagship Displays, Audio & Connected Tech",
    image: "/images/samsung-spotlight.jpg",
  },
];

const AI_DEMOS = [
  {
    query: "Headphones under ₹15,000 for travel",
    reply:
      "Found 2 travel-ready ANC audio picks under ₹15,000 with 40-hour battery life and spatial noise cancellation:",
    items: ["prod-2", "prod-7"],
  },
  {
    query: "Minimalist monochrome sneakers",
    reply:
      "Curated 2 clean monochrome silhouettes combining all-day street cushioning with timeless minimalism:",
    items: ["prod-6", "prod-1"],
  },
  {
    query: "Everyday waterproof tech backpack",
    reply:
      "Here are 2 weather-sealed daily carry essentials engineered for 16-inch laptops and rain protection:",
    items: ["prod-3", "prod-4"],
  },
];

const CATEGORIES = [
  "All Picks",
  "Nike",
  "Adidas",
  "H&M",
  "Levi's",
  "Zara",
  "Puma",
  "Samsung",
  "Sony",
];

function normalizeHomeProduct(p, idx) {
  const price = Number(p.price) || 2999;
  const originalPrice = Number(p.originalPrice || p.mrp) || Math.round(price * 1.25);
  const rawBrand = p.brand || "ShopGenie";
  const colors =
    Array.isArray(p.colors) && p.colors.length > 0 && p.colors.every((c) => /^#/.test(String(c)))
      ? p.colors.slice(0, 3)
      : ["#18181B", "#4F46E5", "#E5E7EB"];

  const image =
    p.image ||
    p.img ||
    (Array.isArray(p.images) ? p.images[0] : "") ||
    p.imageUrl ||
    p.thumbnail ||
    "";

  return {
    ...p,
    id: p._id || p.id || `home-db-${idx}`,
    brand: rawBrand,
    name: p.name || p.title || "Product",
    category: p.category || "Fashion",
    price,
    originalPrice,
    rating: Number(p.rating || 4.7).toFixed(1),
    reviews: p.reviewsCount || p.reviews || 120 + (idx % 300),
    tag: p.badge || (originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF` : "NEW"),
    tagClass: idx % 2 === 0 ? "nhp-tag-dark" : "nhp-tag-accent",
    colors,
    variantNames: p.variantNames || [],
    image: typeof image === "string" ? image.trim() : "",
  };
}

function interleaveByBrand(items) {
  const buckets = new Map();
  for (const item of items) {
    if (!item.image) continue;
    const b = (item.brand || "other").toLowerCase();
    if (!buckets.has(b)) buckets.set(b, []);
    buckets.get(b).push(item);
  }
  const result = [];
  const lists = Array.from(buckets.values());
  let i = 0;
  let added = true;
  while (added) {
    added = false;
    for (const list of lists) {
      if (i < list.length) {
        result.push(list[i]);
        added = true;
      }
    }
    i++;
  }
  return result;
}

export default function NewHomePage({
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onSelectProduct,
  onOpenAICopilot,
  onNavigate,
}) {
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroProgress, setHeroProgress] = useState(0);
  const [heroColorFilter, setHeroColorFilter] = useState("none");
  const [heroAdded, setHeroAdded] = useState(false);

  const [activeCategory, setActiveCategory] = useState("All Picks");
  const [addedCardId, setAddedCardId] = useState(null);
  const [variantMap, setVariantMap] = useState({});
  const [dbProducts, setDbProducts] = useState(() =>
    interleaveByBrand(
      (BRAND_STORE_PRODUCTS || []).map(normalizeHomeProduct).filter((p) => p.image)
    )
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.success && Array.isArray(data.products) && data.products.length > 0) {
          const normalized = data.products.map(normalizeHomeProduct).filter((p) => p.image);
          if (normalized.length > 0) {
            setDbProducts(interleaveByBrand(normalized));
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const [aiIndex, setAiIndex] = useState(0);
  const [aiQueryText, setAiQueryText] = useState(AI_DEMOS[0].query);
  const [aiReplyText, setAiReplyText] = useState(AI_DEMOS[0].reply);
  const [aiItemIds, setAiItemIds] = useState(AI_DEMOS[0].items);
  const [aiThinking, setAiThinking] = useState(false);
  const [customAiInput, setCustomAiInput] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState("");

  const tiltCardRef = useRef(null);
  const tiltGlareRef = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroLoaded(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const heroSlides = (() => {
    if (dbProducts.length === 0) return [];
    const pick = (pred, excludeIds) =>
      dbProducts.find((p) => !excludeIds.has(p.id) && pred(p)) ||
      dbProducts.find((p) => !excludeIds.has(p.id));

    const used = new Set();
    const s1 = pick((p) => /nike|adidas|puma/i.test(p.brand), used);
    if (s1) used.add(s1.id);
    const s2 = pick((p) => /sony|samsung/i.test(p.brand), used);
    if (s2) used.add(s2.id);
    const s3 = pick((p) => /zara|h&m|levi/i.test(p.brand), used);
    if (s3) used.add(s3.id);

    return [s1, s2, s3].filter(Boolean).map((p, idx) => ({
      ...p,
      badge: idx === 0 ? "Streetwear Icon" : idx === 1 ? "Flagship Drop" : "Editorial Pick",
      matchScore: `${96 + idx}%`,
      matchLabel: `${p.brand} Live Catalog`,
      spec: p.category || "Verified Genuine",
    }));
  })();

  // Auto-progressing hero spotlight
  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const interval = setInterval(() => {
      setHeroProgress((prev) => {
        if (prev >= 100) {
          setActiveSlide((s) => (s + 1) % heroSlides.length);
          setHeroColorFilter("none");
          return 0;
        }
        return prev + 2;
      });
    }, 110);
    return () => clearInterval(interval);
  }, [heroPaused, heroSlides.length]);

  const currentHero = heroSlides[activeSlide % Math.max(1, heroSlides.length)] || {
    id: "hero-loading",
    badge: "Flagship Drop",
    matchScore: "98%",
    matchLabel: "Live Database Catalog",
    category: "ShopGenie Verified",
    name: "Loading Featured Drop...",
    spec: "Syncing Live Inventory",
    price: 0,
    originalPrice: 0,
    image: "",
  };

  const handleHeroMouseMove = (e) => {
    const card = tiltCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;
    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    if (tiltGlareRef.current) {
      tiltGlareRef.current.style.opacity = "1";
      tiltGlareRef.current.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
      tiltGlareRef.current.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    }
  };

  const handleHeroMouseLeave = () => {
    if (tiltCardRef.current) {
      tiltCardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
    if (tiltGlareRef.current) {
      tiltGlareRef.current.style.opacity = "0";
    }
  };

  const handleHeroAdd = () => {
    onAddToCart?.(currentHero);
    setHeroAdded(true);
    setTimeout(() => setHeroAdded(false), 1200);
  };

  const handleQuickAdd = (prod) => {
    onAddToCart?.(prod);
    setAddedCardId(prod.id);
    setTimeout(() => setAddedCardId(null), 1150);
  };

  const filterAndScroll = () => {
    onNavigate?.("category");
  };

  const runAiPrompt = (idx) => {
    setAiIndex(idx);
    const demo = AI_DEMOS[idx];
    setAiQueryText(demo.query);
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setAiReplyText(demo.reply);
      setAiItemIds(demo.items);
    }, 450);
  };

  const handleCustomAiSubmit = (e) => {
    e.preventDefault();
    const val = customAiInput.trim();
    if (!val) return;
    setAiQueryText(val);
    setCustomAiInput("");
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setAiReplyText(
        `Here are the top ShopGenie AI matches for "${val}" with express delivery:`
      );
      setAiItemIds(["prod-4", "prod-3"]);
    }, 450);
  };

  const filteredProducts = (() => {
    const source = dbProducts;
    if (activeCategory === "All Picks") return source.slice(0, 12);

    const cat = activeCategory.toLowerCase();
    return source
      .filter((p) => {
        const brand = (p.brand || "").toLowerCase();
        const hay = `${brand} ${p.category} ${p.name}`.toLowerCase();
        if (cat === "h&m") return brand.includes("h&m") || brand.includes("handm") || brand === "hm";
        if (cat === "levi's") return brand.includes("levi");
        if (["nike", "adidas", "zara", "puma", "samsung", "sony"].includes(cat)) {
          return brand.includes(cat);
        }
        if (cat === "footwear") return /shoe|sneaker|runner|footwear|boot|slide|nike|adidas|puma/.test(hay);
        if (cat === "audio & tech") return /audio|headphone|earbud|speaker|tv|phone|watch|laptop|samsung|sony/.test(hay);
        if (cat === "home") return /home|tv|monitor|ac|appliance|lamp|decor|samsung|sony/.test(hay);
        if (cat === "everyday carry") return /bag|backpack|jacket|denim|jeans|shirt|hoodie|levis|zara|h&m/.test(hay);
        return hay.includes(cat);
      })
      .slice(0, 12);
  })();

  const aiMatchedProducts = (() => {
    if (dbProducts.length === 0) return [];
    const tokens = aiQueryText
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2 && !/under|for|with|and|the|below/.test(t));
    const matches = dbProducts.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.description || ""}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    return (matches.length >= 2 ? matches : dbProducts).slice(0, 2);
  })();

  const pickImage = (regex, fallbackIdx = 0) =>
    dbProducts.find((p) => regex.test(`${p.brand} ${p.category} ${p.name}`))?.image ||
    dbProducts[fallbackIdx]?.image ||
    "";

  const bentoFashionImg = pickImage(/nike|adidas|zara|puma/i, 0);
  const bentoAudioImg = pickImage(/sony|headphone|audio|earbud/i, 1);
  const bentoHomeImg = pickImage(/samsung|tv|monitor|home|ac/i, 2);
  const bentoCarryImg = pickImage(/levi|h&m|handm|jacket|denim/i, 3);
  const lookbookMonoImg = pickImage(/zara|h&m|levi/i, 4);
  const lookbookAudioImg = pickImage(/sony|samsung/i, 5);

  return (
    <div className={`nhp-root ${heroLoaded ? "nhp-hero-loaded" : ""}`}>
      {/* 1. EDITORIAL HERO SECTION */}
      <section id="hero" className="nhp-hero">
        <div className="nhp-aurora nhp-aurora-1" />
        <div className="nhp-aurora nhp-aurora-2" />

        <div className="nhp-container nhp-hero-grid">
          <div className="nhp-hero-left">
            <div className="nhp-pill-badge">
              <span className="nhp-ping-dot" />
              <span>Autumn / Winter &bull; Curated by AI</span>
            </div>

            <h1 className="nhp-hero-title">
              <span className="nhp-kinetic-mask">
                <span className="nhp-kinetic-line" style={{ transitionDelay: "80ms" }}>
                  Curated style &amp;
                </span>
              </span>
              <span className="nhp-kinetic-mask">
                <span className="nhp-kinetic-line" style={{ transitionDelay: "190ms" }}>
                  flagship tech,
                </span>
              </span>
              <span className="nhp-kinetic-mask">
                <span
                  className="nhp-kinetic-line nhp-serif-italic"
                  style={{ transitionDelay: "300ms" }}
                >
                  delivered effortlessly.
                </span>
              </span>
            </h1>

            <p className="nhp-hero-sub">
              Discover acoustic flagships, carbon-plated runners, and architectural everyday carry
              tailored to your taste by ShopGenie&rsquo;s personal AI concierge.
            </p>

            <div className="nhp-hero-ctas">
              <button
                type="button"
                className="nhp-btn-primary"
                onClick={() => onNavigate?.("category")}
              >
                <span>Shop New Arrivals</span>
                <ArrowRight size={16} />
              </button>
              <button type="button" className="nhp-btn-secondary" onClick={onOpenAICopilot}>
                <Sparkles size={16} color="#FF5500" />
                <span>Ask AI Stylist</span>
              </button>
            </div>

            <div className="nhp-trust-strip">
              <div className="nhp-trust-item">
                <div className="nhp-trust-icon">
                  <Zap size={16} color="#FF5500" />
                </div>
                <div>
                  <b>24-Hr Express</b>
                  <span>Metro Delivery</span>
                </div>
              </div>
              <div className="nhp-trust-item">
                <div className="nhp-trust-icon">
                  <RotateCcw size={16} />
                </div>
                <div>
                  <b>30-Day Returns</b>
                  <span>Doorstep Pickup</span>
                </div>
              </div>
              <div className="nhp-trust-item">
                <div className="nhp-trust-icon">
                  <ShieldCheck size={16} color="#059669" />
                </div>
                <div>
                  <b>100% Authentic</b>
                  <span>Verified Brands</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 3D Editorial Brand Stage (No product card) */}
          <div className="nhp-hero-right">
            <div className="nhp-stage-box">
              <div className="nhp-float-pill nhp-float-tl">
                <div className="nhp-match-score">8+</div>
                <div>
                  <small>Official Flagships</small>
                  <b>Verified Brand Stores</b>
                </div>
              </div>

              <div className="nhp-float-pill nhp-float-br">
                <span className="nhp-emerald-dot" />
                <b>AI Voice Stylist Ready</b>
              </div>

              {(() => {
                const activeCampaign =
                  HERO_CAMPAIGNS[activeSlide % HERO_CAMPAIGNS.length];
                return (
                  <div
                    ref={tiltCardRef}
                    onMouseMove={handleHeroMouseMove}
                    onMouseLeave={handleHeroMouseLeave}
                    className="nhp-tilt-card nhp-editorial-stage"
                  >
                    <div ref={tiltGlareRef} className="nhp-tilt-glare" />
                    <div className="nhp-editorial-visual">
                      <img
                        src={activeCampaign.image}
                        alt={activeCampaign.brand}
                        className="nhp-editorial-bg"
                      />
                      <div className="nhp-editorial-scrim" />

                      <div className="nhp-editorial-top">
                        <span className="nhp-spotlight-badge">
                          {activeCampaign.eyebrow}
                        </span>
                        <span className="nhp-editorial-live">
                          <Sparkles size={12} /> SHOPGENIE ATELIER
                        </span>
                      </div>

                      <div className="nhp-editorial-bottom">
                        <small>{activeCampaign.brand} Official Store</small>
                        <h2>{activeCampaign.headline}</h2>
                        <p>{activeCampaign.subline}</p>
                        <div className="nhp-editorial-actions">
                          <button
                            type="button"
                            className="nhp-editorial-cta"
                            onClick={() =>
                              onNavigate?.(
                                "brand-store",
                                "All Categories",
                                "all",
                                activeCampaign.id
                              )
                            }
                          >
                            <span>Visit {activeCampaign.brand} Store</span>
                            <ArrowUpRight size={15} />
                          </button>
                          <button
                            type="button"
                            className="nhp-editorial-ghost"
                            onClick={() => onNavigate?.("category")}
                          >
                            All Brands
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="nhp-editorial-switcher">
                      {HERO_CAMPAIGNS.map((camp, idx) => (
                        <button
                          key={camp.id}
                          type="button"
                          className={`nhp-ed-tab ${
                            activeSlide % HERO_CAMPAIGNS.length === idx
                              ? "is-active"
                              : ""
                          }`}
                          onClick={() => {
                            setActiveSlide(idx);
                            setHeroProgress(0);
                          }}
                        >
                          {camp.brand}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* 2. INFINITE MARQUEE */}
      <section className="nhp-marquee-wrap" aria-label="Brand Partners">
        <div className="nhp-marquee-track nhp-marquee-left">
          {[1, 2].map((dup) => (
            <div key={dup} className="nhp-marquee-group">
              <span>• SONY ACOUSTICS</span>
              <span>• NIKE RUNNING</span>
              <span>• ADIDAS ORIGINALS</span>
              <span>• BRAUN OBJECTS</span>
              <span>• NOTHING AUDIO</span>
              <span>• ZARA STUDIO</span>
              <span>• NOMAD CARRY</span>
              <span>• LEVI&rsquo;S DENIM</span>
            </div>
          ))}
        </div>
        <div className="nhp-marquee-track nhp-marquee-right">
          {[1, 2].map((dup) => (
            <div key={dup} className="nhp-marquee-group nhp-marquee-sub">
              <span>⚡ Free Express Shipping</span>
              <span>— ✨ Personal AI Concierge</span>
              <span>— ↺ 30-Day Doorstep Returns</span>
              <span>— ✓ 100% Verified Quality &amp; GST Invoice</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BENTO CATEGORY GRID */}
      <section id="categories" className="nhp-section">
        <div className="nhp-container">
          <div className="nhp-sec-head">
            <div>
              <span className="nhp-eyebrow">Curated Departments</span>
              <h2>Shop by Category</h2>
            </div>
            <button
              type="button"
              className="nhp-link-arrow"
              style={{ background: "none", border: "none", cursor: "pointer" }}
              onClick={() => onNavigate?.("category")}
            >
              Browse Full Catalog <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="nhp-bento-grid">
            <div className="nhp-bento-feature" onClick={() => filterAndScroll("Footwear")}>
              {bentoFashionImg && <img src={bentoFashionImg} alt="Fashion & Apparel" />}
              <div className="nhp-bento-grad" />
              <div className="nhp-bento-feature-body">
                <div className="nhp-bento-top">
                  <span className="nhp-glass-tag">420+ Styles</span>
                  <span className="nhp-circle-arrow">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
                <div>
                  <small>Fashion &amp; Footwear</small>
                  <h3>Streetwear &amp; Runners</h3>
                  <p>
                    Architectural silhouettes, heavyweight essentials, and carbon-plated footwear.
                  </p>
                </div>
              </div>
            </div>

            <div className="nhp-bento-subgrid">
              <div className="nhp-bento-card nhp-bg-sand" onClick={() => filterAndScroll("Audio & Tech")}>
                {bentoAudioImg && <img src={bentoAudioImg} alt="Audio & Tech" />}
                <div className="nhp-bento-icon">
                  <Headphones size={16} color="#FF5500" />
                </div>
                <h3>Audio &amp; Tech</h3>
                <p>ANC Audio &bull; Wearables</p>
                <span className="nhp-bento-link">
                  Explore <ChevronRight size={14} />
                </span>
              </div>

              <div className="nhp-bento-card nhp-bg-stone" onClick={() => filterAndScroll("Home")}>
                {bentoHomeImg && <img src={bentoHomeImg} alt="Home & Living" />}
                <div className="nhp-bento-icon">
                  <LampDesk size={16} />
                </div>
                <h3>Home &amp; Living</h3>
                <p>Minimalist Lighting &amp; Decor</p>
                <span className="nhp-bento-link">
                  Explore <ChevronRight size={14} />
                </span>
              </div>

              <div className="nhp-bento-card nhp-bg-white" onClick={() => filterAndScroll("Everyday Carry")}>
                {bentoCarryImg && <img src={bentoCarryImg} alt="Everyday Carry" />}
                <div className="nhp-bento-icon">
                  <Briefcase size={16} />
                </div>
                <h3>Everyday Carry</h3>
                <p>Weatherproof Packs &amp; Gear</p>
                <span className="nhp-bento-link">
                  Explore <ChevronRight size={14} />
                </span>
              </div>

              <div className="nhp-bento-card nhp-bg-dark" onClick={() => filterAndScroll("Footwear")}>
                <div className="nhp-bento-icon nhp-icon-dark">
                  <Footprints size={16} color="#FF5500" />
                </div>
                <h3>Performance Footwear</h3>
                <p>Carbon Runners &amp; Classics</p>
                <span className="nhp-bento-link" style={{ color: "#fdba74" }}>
                  Shop Footwear <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TOP BRANDS YOU TRUST (Keeps Nike 242+ & MongoDB Brand Stores accessible) */}
      <TopBrands
        onSelectBrand={(brandName) =>
          onNavigate?.("brand-store", "All Categories", "all", brandName.toLowerCase())
        }
      />

      {/* 6. INTERACTIVE AI STYLIST / CONCIERGE SECTION */}
      <section id="ai-concierge" className="nhp-ai-section">
        <div className="nhp-container nhp-ai-grid">
          <div className="nhp-ai-left">
            <div className="nhp-ai-pill">
              <Sparkles size={14} color="#FF5500" />
              <span>ShopGenie AI Concierge</span>
            </div>
            <h2>Describe what you need. Let AI curate your cart.</h2>
            <p>
              Skip endless scrolling. Tap a prompt or describe your occasion and budget—our AI
              scans verified specs and real buyer reviews in milliseconds.
            </p>

            <div className="nhp-ai-prompts">
              <small>Try a live prompt:</small>
              {AI_DEMOS.map((d, idx) => (
                <button
                  key={d.query}
                  type="button"
                  className={aiIndex === idx ? "is-active" : ""}
                  onClick={() => runAiPrompt(idx)}
                >
                  <span>&ldquo;{d.query}&rdquo;</span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          </div>

          <div className="nhp-ai-right">
            <div className="nhp-ai-window">
              <div className="nhp-ai-win-head">
                <div className="nhp-ai-bot">
                  <div className="nhp-ai-bot-icon">
                    <Bot size={18} />
                  </div>
                  <div>
                    <b>ShopGenie AI Stylist</b>
                    <span>
                      <i className="nhp-online-dot" /> Online &bull; Instant Curation
                    </span>
                  </div>
                </div>
                <button type="button" className="nhp-ai-open-full" onClick={onOpenAICopilot}>
                  Open Full AI Chat
                </button>
              </div>

              <div className="nhp-ai-user-bubble">{aiQueryText}</div>

              {aiThinking ? (
                <div className="nhp-ai-thinking">Curating top matches...</div>
              ) : (
                <>
                  <div className="nhp-ai-reply-bubble">{aiReplyText}</div>
                  <div className="nhp-ai-mini-grid">
                    {aiMatchedProducts.map((item) => (
                      <div key={item.id} className="nhp-ai-mini-card">
                        <img src={item.image} alt={item.name} />
                        <div>
                          <small>{item.brand}</small>
                          <h4>{item.name}</h4>
                          <div className="nhp-ai-mini-foot">
                            <b>₹{item.price.toLocaleString("en-IN")}</b>
                            <button type="button" onClick={() => onAddToCart?.(item)}>
                              + Add to Bag
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <form onSubmit={handleCustomAiSubmit} className="nhp-ai-form">
                <input
                  type="text"
                  placeholder="Ask AI anything (e.g., minimalist watch under ₹5,000)..."
                  value={customAiInput}
                  onChange={(e) => setCustomAiInput(e.target.value)}
                />
                <button type="submit">Ask</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 7. EDITORIAL LOOKBOOK SPLIT BANNERS */}
      <section id="lookbook" className="nhp-section">
        <div className="nhp-container nhp-lookbook-grid">
          <div className="nhp-lookbook-card nhp-lb-light">
            {lookbookMonoImg && (
              <img src={lookbookMonoImg} alt="Autumn Monochrome Drop" />
            )}
            <div className="nhp-lb-content">
              <span className="nhp-lb-badge-orange">Autumn Monochrome Drop &bull; Flat 30% Off</span>
              <h3>The Monochrome Edit</h3>
              <p>
                Sculptural desk lamps, matte aluminum accessories, and ergonomic workspace
                essentials built for deep focus.
              </p>
              <button type="button" onClick={() => filterAndScroll("Home")}>
                Shop Monochrome Drop <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="nhp-lookbook-card nhp-lb-dark">
            {lookbookAudioImg && (
              <img src={lookbookAudioImg} alt="Soundscapes Wireless Audio" />
            )}
            <div className="nhp-lb-grad" />
            <div className="nhp-lb-content">
              <span className="nhp-lb-badge-glass">Acoustic Flagships</span>
              <h3>Soundscapes: Next-Gen Wireless Audio</h3>
              <p>
                Lossless spatial sound and adaptive noise cancellation engineered for travel and
                studio listening.
              </p>
              <button type="button" className="nhp-lb-btn-white" onClick={() => filterAndScroll("Audio & Tech")}>
                Explore Audio <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. REVIEWS & NEWSLETTER */}
      <section className="nhp-section nhp-section-sand">
        <div className="nhp-container">
          <div className="nhp-sec-head">
            <div>
              <span className="nhp-eyebrow">Community Proof</span>
              <h2>Loved by 50,000+ Shoppers</h2>
            </div>
            <div className="nhp-rating-summary">
              <span>★★★★★</span>
              <b>4.9/5 Average Rating</b>
            </div>
          </div>

          <div className="nhp-reviews-grid">
            {[
              {
                initials: "AR",
                name: "Aarav Sharma",
                city: "Bengaluru",
                text: "“Asked ShopGenie AI for monochrome sneakers under ₹7,000 and the AeroPulse Runners arrived the next morning. Zero clutter, spot-on sizing.”",
              },
              {
                initials: "PK",
                name: "Priya Kapoor",
                city: "Mumbai",
                text: "“The curation feels like a design gallery rather than a noisy marketplace. My Studio ANC Pro headphones and desk lamp look incredible together.”",
              },
              {
                initials: "RN",
                name: "Rohan Nair",
                city: "New Delhi",
                text: "“Seamless checkout with UPI, authentic sealed packaging, and genuinely helpful AI recommendations. Easily my favorite store for tech & carry.”",
              },
            ].map((r) => (
              <div key={r.name} className="nhp-review-card">
                <div className="nhp-review-stars">★★★★★</div>
                <p>{r.text}</p>
                <div className="nhp-review-author">
                  <div className="nhp-avatar">{r.initials}</div>
                  <div>
                    <b>{r.name}</b>
                    <small>Verified Buyer &bull; {r.city}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="nhp-newsletter">
            <div>
              <span className="nhp-eyebrow">Members Club</span>
              <h3>Get ₹500 off your first curated order.</h3>
              <p>Early access to limited drops, private member pricing, and weekly AI style edits.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.target.reset();
                setNewsletterMsg("Welcome! Code GENIE500 unlocked for ₹500 off.");
              }}
            >
              <input type="email" required placeholder="Enter your email address" />
              <button type="submit">Unlock ₹500 Off</button>
            </form>
            {newsletterMsg && <p className="nhp-news-ok">{newsletterMsg}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
