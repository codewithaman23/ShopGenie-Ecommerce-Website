import { useState, useMemo, useEffect, useRef } from "react";
import gsap from "gsap";
import "./CategoryPage.css";
import { categoryProducts } from "../data/brandProductsData.js";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Search,
  X,
  Heart,
  ShoppingBag,
  Check,
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
} from "lucide-react";

const SPOTLIGHT_BRANDS = [
  {
    id: "nike",
    name: "Nike",
    badge: "Official Store",
    offer: "Up to 35% Off",
    tagline: "Air Max, Jordan & Running",
    color: "#111827",
    spotlightImage: "/images/nike-spotlight.avif",
    about:
      "Pioneering athletic performance, iconic Air Max cushioning, and game-changing streetwear drops engineered for everyday champions. Explore 240+ verified Nike sneakers, running gear, and apparel.",
  },
  {
    id: "zara",
    name: "Zara",
    badge: "Hot Runway",
    offer: "New Winter '26",
    tagline: "Runway coats & tailoring",
    color: "#0f172a",
    spotlightImage: "/images/zara-spotlight.jpg",
    about:
      "Runway-inspired tailoring, sculptural outerwear, and seasonal statement pieces crafted with modern European silhouettes. Discover Zara's latest Winter '26 edit on ShopGenie.",
  },
  {
    id: "samsung",
    name: "Samsung",
    badge: "Flagship",
    offer: "No-Cost EMI",
    tagline: "Galaxy AI & QLED TVs",
    color: "#1e3a8a",
    spotlightImage: "/images/samsung-spotlight.jpg",
    about:
      "Next-generation Galaxy AI smartphones, QLED 4K displays, and smart connected living engineered for seamless everyday performance.",
  },
  {
    id: "puma",
    name: "Puma",
    badge: "Trending",
    offer: "Flat 30% Off",
    tagline: "Nitro runners & streetwear",
    color: "#b91c1c",
    spotlightImage: "/images/puma-spotlight.webp",
    about:
      "Forever Faster. Explore high-rebound NITRO running shoes, motorsport-inspired sneakers, and bold athletic streetwear.",
  },
  {
    id: "sony",
    name: "Sony",
    badge: "Studio Audio",
    offer: "₹3,000 Cashback",
    tagline: "WH-1000XM5 & Bravia",
    color: "#312e81",
    spotlightImage: "/images/sony-spotlight.avif",
    about:
      "Industry-leading noise cancellation, spatial audio engineering, and Bravia OLED brilliance crafted for audiophiles and creators.",
  },
  {
    id: "adidas",
    name: "Adidas",
    badge: "Originals",
    offer: "Extra 15% Off",
    tagline: "Samba, Ultraboost & Track",
    color: "#064e3b",
    spotlightImage: "/images/adidas-spotlight.avif",
    about:
      "Three Stripes heritage meets Ultraboost energy return. Shop iconic Samba classics, running shoes, and Originals streetwear.",
  },
  {
    id: "hm",
    name: "H&M",
    badge: "Daily Edit",
    offer: "Starting ₹799",
    tagline: "Linen shirts & basics",
    color: "#881337",
    spotlightImage: "/images/hm-spotlight.jpg",
    about:
      "Modern everyday essentials, relaxed linen tailoring, and conscious wardrobe staples designed for effortless layering.",
  },
  {
    id: "levis",
    name: "Levi's",
    badge: "Heritage",
    offer: "Buy 2 Get 20%",
    tagline: "501 Originals & Trucker",
    color: "#1e293b",
    spotlightImage: "/images/levis-spotlight.jpg",
    about:
      "The original American denim icon since 1873. Explore 501 Originals, 511 Slim Fit jeans, and classic Trucker jackets.",
  },
];

const BENTO_CATEGORIES = [
  {
    id: "men",
    dept: "Fashion",
    title: "Men's Fashion",
    watermark: "MEN",
    offer: "Up to 40% Off",
    price: "₹799",
    styles: "420+ Styles",
    chips: ["Streetwear", "Denim", "Sneakers"],
    span: "bento-2x2",
    grad: "linear-gradient(135deg, rgba(11,16,33,0.92), rgba(79,70,229,0.55))",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "women",
    dept: "Fashion",
    title: "Women's Fashion",
    watermark: "WOMEN",
    offer: "Winter '26",
    price: "₹999",
    styles: "580+ Styles",
    chips: ["Runway Coats", "Festive Luxe"],
    span: "bento-2x1",
    grad: "linear-gradient(135deg, rgba(88,28,135,0.88), rgba(219,39,119,0.5))",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "electronics",
    dept: "Tech",
    title: "Electronics",
    watermark: "TECH",
    offer: "Flat 25% Off",
    price: "₹1,499",
    styles: "210+ Items",
    chips: ["Hi-Fi Audio", "Smartwatches"],
    span: "bento-1x1",
    grad: "linear-gradient(135deg, rgba(15,23,42,0.9), rgba(37,99,235,0.6))",
    image: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "kids",
    dept: "Fashion",
    title: "Kids & Baby",
    watermark: "KIDS",
    offer: "Starting ₹499",
    price: "₹499",
    styles: "190+ Styles",
    chips: ["Organic Cotton", "Playwear"],
    span: "bento-1x1",
    grad: "linear-gradient(135deg, rgba(180,83,9,0.85), rgba(245,158,11,0.55))",
    image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "home",
    dept: "Home",
    title: "Home & Living",
    watermark: "HOME",
    offer: "Smart Home",
    price: "₹1,299",
    styles: "160+ Pieces",
    chips: ["Smart Home", "Lighting"],
    span: "bento-2x1",
    grad: "linear-gradient(135deg, rgba(6,78,59,0.88), rgba(16,185,129,0.5))",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "beauty",
    dept: "Home",
    title: "Beauty & Grooming",
    watermark: "GLOW",
    offer: "Verified Luxe",
    price: "₹599",
    styles: "140+ Picks",
    chips: ["Skincare", "Fragrance"],
    span: "bento-2x1",
    grad: "linear-gradient(135deg, rgba(136,19,55,0.88), rgba(244,63,94,0.5))",
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=85",
  },
];

const QUICK_PILLS = ["Streetwear", "Runway Coats", "Hi-Fi Audio", "Festive Luxe", "Smart Home"];

export default function CategoryPage({
  onBackToHome,
  onVisitStore,
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  initialBrand = "all",
  onSelectProduct,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState(
    initialBrand && initialBrand !== "all" ? initialBrand.toLowerCase() : "all"
  );
  const [deptTab, setDeptTab] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [addedId, setAddedId] = useState(null);
  const [heartPopId, setHeartPopId] = useState(null);
  const [dbProducts, setDbProducts] = useState([]);
  const [spotlightModal, setSpotlightModal] = useState(null);
  const [dropsPage, setDropsPage] = useState(1);

  const rootRef = useRef(null);
  const heroCardRef = useRef(null);
  const [heroGlow, setHeroGlow] = useState({ x: 50, y: 50, active: false });

  // GSAP staggered one-by-one entrance animations (matching DealsPage)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        ".catp-hero-pills",
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
      )
        .fromTo(
          ".catp-hero-title",
          { y: 42, opacity: 0, skewY: 1.5 },
          { y: 0, opacity: 1, skewY: 0, duration: 0.65, ease: "power4.out" },
          "-=0.25"
        )
        .fromTo(
          ".catp-search-bar",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
          "-=0.35"
        )
        .fromTo(
          ".catp-quick-pills button",
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power2.out" },
          "-=0.3"
        )
        .fromTo(
          ".catp-stat-card",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.09, ease: "power2.out" },
          "-=0.25"
        )
        .fromTo(
          ".catp-tilt-spotlight",
          { scale: 0.94, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.3)" },
          "-=0.4"
        )
        .fromTo(
          ".catp-brand-card",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: "power3.out" },
          "-=0.3"
        )
        .fromTo(
          ".catp-mid-banner",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
          "-=0.25"
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Fetch live MongoDB products
  useEffect(() => {
    let cancelled = false;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.products)) return;
        const normalized = data.products
          .map((p, idx) => {
            const price = Number(p.price) || 2999;
            const originalPrice = Number(p.originalPrice || p.mrp) || price;
            const img =
              p.image ||
              p.img ||
              (Array.isArray(p.images) ? p.images[0] : "") ||
              p.imageUrl ||
              p.thumbnail ||
              "";
            return {
              ...p,
              id: p._id || p.id || `cat-db-${idx}`,
              name: p.name || p.title || "Product",
              brand: p.brand || "ShopGenie",
              category: p.category || "Fashion",
              price,
              originalPrice,
              rating: Number(p.rating) || 4.6,
              image: typeof img === "string" ? img.trim() : "",
            };
          })
          .filter((p) => Boolean(p.image));
        setDbProducts(normalized);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const allProducts = useMemo(
    () => (dbProducts.length > 0 ? [...dbProducts, ...categoryProducts] : categoryProducts),
    [dbProducts]
  );

  const brandCounts = useMemo(() => {
    const counts = { all: allProducts.length };
    for (const b of SPOTLIGHT_BRANDS) {
      counts[b.id] = allProducts.filter((p) => {
        const pb = (p.brand || "").toLowerCase();
        return pb === b.id || (b.id === "hm" && (pb.includes("h&m") || pb.includes("handm")));
      }).length;
    }
    return counts;
  }, [allProducts]);

  const DROPS_PER_PAGE = 16; // 4 rows x 4 columns

  const filteredDropsAll = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts
      .filter((p) => {
        const pb = (p.brand || "").toLowerCase();
        if (selectedBrand !== "all") {
          const matchBrand =
            pb.includes(selectedBrand) ||
            (selectedBrand === "hm" && (pb.includes("h&m") || pb.includes("handm")));
          if (!matchBrand) return false;
        }
        if (q) {
          const hay = `${p.name} ${p.brand} ${p.category} ${p.description || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "price_asc") return a.price - b.price;
        if (sortBy === "price_desc") return b.price - a.price;
        return 0;
      });
  }, [allProducts, selectedBrand, searchQuery, sortBy]);

  useEffect(() => {
    setDropsPage(1);
  }, [selectedBrand, searchQuery, sortBy]);

  const totalDropsPages = Math.max(1, Math.ceil(filteredDropsAll.length / DROPS_PER_PAGE));
  const safeDropsPage = Math.min(dropsPage, totalDropsPages);
  const filteredDrops = useMemo(() => {
    const start = (safeDropsPage - 1) * DROPS_PER_PAGE;
    return filteredDropsAll.slice(start, start + DROPS_PER_PAGE);
  }, [filteredDropsAll, safeDropsPage]);

  const handleDropsPageChange = (page) => {
    if (page < 1 || page > totalDropsPages || page === safeDropsPage) return;
    setDropsPage(page);
    requestAnimationFrame(() => {
      const el = document.getElementById("brand-drops-section");
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  };

  const getDropsPageNumbers = () => {
    if (totalDropsPages <= 7) {
      return Array.from({ length: totalDropsPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safeDropsPage > 3) pages.push("...");
    const start = Math.max(2, safeDropsPage - 1);
    const end = Math.min(totalDropsPages - 1, safeDropsPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (safeDropsPage < totalDropsPages - 2) pages.push("...");
    pages.push(totalDropsPages);
    return pages;
  };

  const filteredBento = useMemo(
    () =>
      deptTab === "All"
        ? BENTO_CATEGORIES
        : BENTO_CATEGORIES.filter((c) => c.dept === deptTab),
    [deptTab]
  );

  const activeBrandObj = SPOTLIGHT_BRANDS.find((b) => b.id === selectedBrand);

  const handleHeroMouseMove = (e) => {
    const el = heroCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -10;
    const ry = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 10;
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    setHeroGlow({ x, y, active: true });
  };

  const handleHeroMouseLeave = () => {
    if (heroCardRef.current) {
      heroCardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
    setHeroGlow((g) => ({ ...g, active: false }));
  };

  const handleBrandCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  const handleSelectBrand = (brandId) => {
    setSelectedBrand(brandId);
    document.getElementById("brand-drops-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAdd = (p) => {
    onAddToCart?.(p);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  const handleHeart = (p) => {
    onToggleWishlist?.(p);
    setHeartPopId(p.id);
    setTimeout(() => setHeartPopId(null), 450);
  };

  return (
    <div ref={rootRef} className="catp-root">
      {/* 1. ANIMATED MESH-GRADIENT HERO & 3D TILT SPOTLIGHT */}
      <section className="catp-hero">
        <div className="catp-orb catp-orb-indigo" />
        <div className="catp-orb catp-orb-amber" />

        <div className="catp-container catp-hero-grid">
          <div className="catp-hero-left">
            <div className="catp-hero-pills">
              <button type="button" className="catp-glass-btn" onClick={onBackToHome}>
                <ArrowLeft size={15} /> Back to Home
              </button>
              <span className="catp-lookbook-badge">
                <Sparkles size={13} color="#fbbf24" /> Winter &rsquo;26 Editorial Lookbook
              </span>
            </div>

            <h1 className="catp-hero-title">
              Curated Collections, <span>Effortless Style</span>
            </h1>

            <div className="catp-search-bar">
              <Search size={17} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search brands, categories, or drops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear filter">
                  <X size={15} />
                </button>
              )}
              <a href="#brand-drops-section" className="catp-explore-cta">
                Explore Edits
              </a>
            </div>

            <div className="catp-quick-pills">
              {QUICK_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => {
                    setSearchQuery(pill);
                    document.getElementById("brand-drops-section")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {pill}
                </button>
              ))}
            </div>

            <div className="catp-stats-row">
              <div className="catp-stat-card">
                <b>24+ Edits</b>
                <span>Curated weekly</span>
              </div>
              <div className="catp-stat-card">
                <b>Same-Day</b>
                <span>Metro dispatch</span>
              </div>
              <div className="catp-stat-card">
                <b>100% Verified</b>
                <span>Luxury &amp; flagship</span>
              </div>
            </div>
          </div>

          <div className="catp-hero-right">
            <div
              ref={heroCardRef}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              onClick={() =>
                document.getElementById("brand-drops-section")?.scrollIntoView({ behavior: "smooth" })
              }
              className="catp-tilt-spotlight"
            >
              <div
                className="catp-tilt-glow"
                style={{
                  opacity: heroGlow.active ? 1 : 0,
                  background: `radial-gradient(circle at ${heroGlow.x}% ${heroGlow.y}%, rgba(251,191,36,0.28), transparent 60%)`,
                }}
              />
              <span className="catp-watermark">EDIT&rsquo;26</span>
              <span className="catp-capsule-tag">Limited Season Edit</span>
              <h3>Winter &rsquo;26 Street &amp; Tech Capsule</h3>
              <div className="catp-float-img-wrap">
                <div className="catp-indigo-pulse" />
                <img
                  src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80"
                  alt="Winter 26 Capsule"
                />
              </div>
              <div className="catp-spotlight-foot">
                <span>8 Flagship Brands &bull; Live Drops</span>
                <ArrowRight size={17} />
              </div>
            </div>
          </div>

          {totalDropsPages > 1 && (
            <nav className="catp-pagination" aria-label="Brand Drops Pagination">
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === 1}
                onClick={() => handleDropsPageChange(safeDropsPage - 1)}
              >
                &larr; Prev
              </button>
              {getDropsPageNumbers().map((pageNum, idx) =>
                pageNum === "..." ? (
                  <span key={`catp-ellipsis-${idx}`} className="catp-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    type="button"
                    className={`catp-page-num ${safeDropsPage === pageNum ? "is-active" : ""}`}
                    aria-current={safeDropsPage === pageNum ? "page" : undefined}
                    onClick={() => handleDropsPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === totalDropsPages}
                onClick={() => handleDropsPageChange(safeDropsPage + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 2. BRANDS IN THE SPOTLIGHT — 4-COLUMN GRID */}
      <section className="catp-section">
        <div className="catp-container">
          <div className="catp-sec-head">
            <div>
              <span className="catp-eyebrow">Official Flagship Partners</span>
              <h2>Brands in the Spotlight</h2>
            </div>
            {selectedBrand !== "all" && (
              <button
                type="button"
                className="catp-reset-btn"
                onClick={() => setSelectedBrand("all")}
              >
                View All Brands
              </button>
            )}
          </div>

          <div className="catp-brands-grid">
            {SPOTLIGHT_BRANDS.map((b, idx) => {
              const isActive = selectedBrand === b.id;
              return (
                <div
                  key={b.id}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  onMouseMove={handleBrandCardMove}
                  onClick={() => setSpotlightModal(b)}
                  className={`catp-brand-card ${isActive ? "is-active" : ""}`}
                >
                  <div className="catp-brand-shine" />
                  <div className="catp-brand-top">
                    <span className="catp-brand-emblem" style={{ background: b.color }}>
                      {b.name.charAt(0)}
                    </span>
                    <span className={`catp-brand-badge ${isActive ? "is-amber" : ""}`}>
                      {isActive ? "Active Filter" : b.badge}
                    </span>
                  </div>
                  <h3>{b.name}</h3>
                  <p>{b.tagline}</p>
                  <div className="catp-brand-foot">
                    <span>{b.offer}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVisitStore?.(b.id);
                      }}
                    >
                      Store <ArrowUpRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {totalDropsPages > 1 && (
            <nav className="catp-pagination" aria-label="Brand Drops Pagination">
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === 1}
                onClick={() => handleDropsPageChange(safeDropsPage - 1)}
              >
                &larr; Prev
              </button>
              {getDropsPageNumbers().map((pageNum, idx) =>
                pageNum === "..." ? (
                  <span key={`catp-ellipsis-${idx}`} className="catp-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    type="button"
                    className={`catp-page-num ${safeDropsPage === pageNum ? "is-active" : ""}`}
                    aria-current={safeDropsPage === pageNum ? "page" : undefined}
                    onClick={() => handleDropsPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === totalDropsPages}
                onClick={() => handleDropsPageChange(safeDropsPage + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 3. CATEGORIES EDITORIAL HERO BANNER */}
      <section className="catp-section catp-section-slate">
        <div className="catp-container">
          <div className="catp-mid-banner">
            <div className="catp-mid-banner-content">
              <span className="catp-mid-pill">
                <Sparkles size={13} /> WINTER ’26 EXCLUSIVE EDIT
              </span>
              <h2>Elevate Your Wardrobe &amp; Tech Setup</h2>
              <p>
                Discover 1,000+ verified styles across Nike, Zara, Adidas, Puma, H&amp;M,
                Levi&rsquo;s, Samsung, and Sony — backed by express doorstep delivery and
                Cash on Delivery.
              </p>
              <div className="catp-mid-actions">
                <button
                  type="button"
                  className="catp-mid-btn-primary"
                  onClick={() => {
                    const el = document.getElementById("brand-drops-section");
                    if (el) {
                      const y = el.getBoundingClientRect().top + window.scrollY - 90;
                      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
                    }
                  }}
                >
                  <span>Browse All Drops</span>
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  className="catp-mid-btn-ghost"
                  onClick={() => onVisitStore?.("nike")}
                >
                  <span>Explore Nike Store</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>

            <div className="catp-mid-banner-visual">
              <img
                src="/images/zara-spotlight.jpg"
                alt="Winter '26 Editorial Collection"
                loading="lazy"
              />
              <div className="catp-mid-visual-badge">
                <b>Up to 40% OFF</b>
                <small>Verified Official Brands</small>
              </div>
            </div>
          </div>

          {totalDropsPages > 1 && (
            <nav className="catp-pagination" aria-label="Brand Drops Pagination">
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === 1}
                onClick={() => handleDropsPageChange(safeDropsPage - 1)}
              >
                &larr; Prev
              </button>
              {getDropsPageNumbers().map((pageNum, idx) =>
                pageNum === "..." ? (
                  <span key={`catp-ellipsis-${idx}`} className="catp-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    type="button"
                    className={`catp-page-num ${safeDropsPage === pageNum ? "is-active" : ""}`}
                    aria-current={safeDropsPage === pageNum ? "page" : undefined}
                    onClick={() => handleDropsPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === totalDropsPages}
                onClick={() => handleDropsPageChange(safeDropsPage + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 4. MOST-WANTED BRAND DROPS */}
      <section id="brand-drops-section" className="catp-section">
        <div className="catp-container">
          <div className="catp-sec-head">
            <div>
              <span className="catp-eyebrow">Live Catalog</span>
              <h2>Most-Wanted Brand Drops</h2>
            </div>
            <select
              className="catp-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured Drops</option>
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="catp-drop-tabs">
            <button
              type="button"
              className={selectedBrand === "all" ? "is-active" : ""}
              onClick={() => setSelectedBrand("all")}
            >
              All Brands ({brandCounts.all})
            </button>
            {SPOTLIGHT_BRANDS.map((b) => (
              <button
                key={b.id}
                type="button"
                className={selectedBrand === b.id ? "is-active" : ""}
                onClick={() => setSelectedBrand(b.id)}
              >
                {b.name} ({brandCounts[b.id] || 0})
              </button>
            ))}
          </div>

          {activeBrandObj && (
            <div className="catp-active-banner">
              <div className="catp-active-left">
                <span className="catp-brand-emblem" style={{ background: activeBrandObj.color }}>
                  {activeBrandObj.name.charAt(0)}
                </span>
                <div>
                  <strong>{activeBrandObj.name} Official Drops</strong>
                  <small>{activeBrandObj.offer} &bull; {activeBrandObj.tagline}</small>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedBrand("all")}>
                View all {brandCounts.all} brand drops
              </button>
            </div>
          )}

          <div className="catp-products-grid">
            {filteredDrops.map((p, idx) => {
              const isWishlisted = wishlist.some((w) => w.id === p.id);
              const isAdded = addedId === p.id;
              const isPop = heartPopId === p.id;
              const off =
                p.originalPrice > p.price
                  ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                  : 0;

              return (
                <article
                  key={`${p.id}-${idx}`}
                  data-brand={(p.brand || "").toLowerCase()}
                  style={{ animationDelay: `${(idx % 8) * 45}ms` }}
                  className="catp-product-card"
                  onClick={() => onSelectProduct?.(p)}
                >
                  <div className="catp-prod-img">
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/nike-spotlight.avif";
                      }}
                    />
                    {off > 0 && <span className="catp-off-badge">{off}% OFF</span>}
                    <button
                      type="button"
                      className={`catp-heart-btn ${isPop ? "is-pop" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleHeart(p);
                      }}
                    >
                      <Heart
                        size={16}
                        fill={isWishlisted ? "#e11d48" : "none"}
                        color={isWishlisted ? "#e11d48" : "#0f172a"}
                      />
                    </button>
                  </div>

                  <div className="catp-prod-body">
                    <div className="catp-prod-meta">
                      <span>{p.brand}</span>
                      <b>
                        <Star size={12} fill="#fbbf24" color="#fbbf24" /> {p.rating}
                      </b>
                    </div>
                    <h3>{p.name}</h3>
                    <div className="catp-prod-price">
                      <b>₹{Number(p.price).toLocaleString("en-IN")}</b>
                      {p.originalPrice > p.price && (
                        <s>₹{Number(p.originalPrice).toLocaleString("en-IN")}</s>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`catp-add-btn ${isAdded ? "is-added" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdd(p);
                      }}
                    >
                      {isAdded ? (
                        <>
                          <Check size={15} /> Added to Bag
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={15} /> Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {totalDropsPages > 1 && (
            <nav className="catp-pagination" aria-label="Brand Drops Pagination">
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === 1}
                onClick={() => handleDropsPageChange(safeDropsPage - 1)}
              >
                &larr; Prev
              </button>
              {getDropsPageNumbers().map((pageNum, idx) =>
                pageNum === "..." ? (
                  <span key={`catp-ellipsis-${idx}`} className="catp-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    type="button"
                    className={`catp-page-num ${safeDropsPage === pageNum ? "is-active" : ""}`}
                    aria-current={safeDropsPage === pageNum ? "page" : undefined}
                    onClick={() => handleDropsPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === totalDropsPages}
                onClick={() => handleDropsPageChange(safeDropsPage + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </div>
      </section>

      {/* 5. TRUST STRIP */}
      <section className="catp-trust-strip">
        <div className="catp-container catp-trust-grid">
          <div className="catp-trust-cell">
            <Truck size={20} color="#4f46e5" />
            <div>
              <b>Free &amp; Fast Delivery</b>
              <small>On orders above ₹499</small>
            </div>
          </div>
          <div className="catp-trust-cell">
            <RotateCcw size={20} color="#4f46e5" />
            <div>
              <b>14-Day Easy Returns</b>
              <small>Instant doorstep pickup</small>
            </div>
          </div>
          <div className="catp-trust-cell">
            <ShieldCheck size={20} color="#4f46e5" />
            <div>
              <b>100% Genuine Brands</b>
              <small>Verified official partners</small>
            </div>
          </div>
          <div className="catp-trust-cell">
            <Headphones size={20} color="#4f46e5" />
            <div>
              <b>24/7 Priority Care</b>
              <small>AI &amp; human concierge</small>
            </div>
          </div>

          {totalDropsPages > 1 && (
            <nav className="catp-pagination" aria-label="Brand Drops Pagination">
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === 1}
                onClick={() => handleDropsPageChange(safeDropsPage - 1)}
              >
                &larr; Prev
              </button>
              {getDropsPageNumbers().map((pageNum, idx) =>
                pageNum === "..." ? (
                  <span key={`catp-ellipsis-${idx}`} className="catp-page-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={pageNum}
                    type="button"
                    className={`catp-page-num ${safeDropsPage === pageNum ? "is-active" : ""}`}
                    aria-current={safeDropsPage === pageNum ? "page" : undefined}
                    onClick={() => handleDropsPageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                className="catp-page-btn"
                disabled={safeDropsPage === totalDropsPages}
                onClick={() => handleDropsPageChange(safeDropsPage + 1)}
              >
                Next &rarr;
              </button>
            </nav>
          )}
        </div>
      </section>
      {/* 6. ANIMATED BRAND SPOTLIGHT MODAL */}
      {spotlightModal && (
        <div
          className="catp-brand-modal-backdrop"
          onClick={() => setSpotlightModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${spotlightModal.name} Spotlight`}
        >
          <div
            className="catp-brand-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="catp-brand-modal-close"
              onClick={() => setSpotlightModal(null)}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="catp-brand-modal-media">
              <img
                src={
                  spotlightModal.spotlightImage ||
                  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85"
                }
                alt={spotlightModal.name}
              />
              <span className="catp-brand-modal-offer">{spotlightModal.offer}</span>
            </div>

            <div className="catp-brand-modal-body">
              <div className="catp-brand-modal-head">
                <span
                  className="catp-brand-emblem"
                  style={{ background: spotlightModal.color }}
                >
                  {spotlightModal.name.charAt(0)}
                </span>
                <div>
                  <small>{spotlightModal.badge}</small>
                  <h3>{spotlightModal.name}</h3>
                </div>
              </div>

              <p className="catp-brand-modal-about">
                {spotlightModal.about ||
                  `${spotlightModal.tagline}. Explore verified ${spotlightModal.name} drops, exclusive deals, and express delivery on ShopGenie.`}
              </p>

              <button
                type="button"
                className="catp-brand-modal-cta"
                onClick={() => {
                  const id = spotlightModal.id;
                  setSpotlightModal(null);
                  onVisitStore?.(id);
                }}
              >
                <span>Visit Store</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
