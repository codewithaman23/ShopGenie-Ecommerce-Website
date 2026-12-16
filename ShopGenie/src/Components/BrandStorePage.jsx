import { useState, useMemo, useEffect } from "react";
import "./BrandStorePage.css";
import { getBrandStoreData } from "../data/brandStoresData.js";
import { Heart, ShoppingBag, Check, SlidersHorizontal, ArrowLeft } from "lucide-react";

function BrandStorePage({
  brandId = "nike",
  onBack,
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onSelectProduct,
}) {
  const { meta, products: staticProducts } = useMemo(
    () => getBrandStoreData(brandId),
    [brandId]
  );
  const [dbProducts, setDbProducts] = useState(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Fetch live products from MongoDB for this brand
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    setDbProducts(null);
    setIsLoadingProducts(true);

    fetch(`/api/products/${brandId.toLowerCase()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.products) || data.products.length === 0) {
          return;
        }
        const normalized = data.products.map((p, idx) => {
          const price = Number(p.price) || 2999;
          const originalPrice = Number(p.originalPrice) || price;
          const discount =
            p.discount ??
            (originalPrice > price
              ? Math.round(((originalPrice - price) / originalPrice) * 100)
              : 0);
          return {
            ...p,
            id: p._id || p.id || `${brandId}-${idx}`,
            name: p.name || p.title || "Product",
            brand: p.brand || meta.name,
            category: p.category || "All",
            price,
            originalPrice,
            discount,
            rating: Number(p.rating) || 4.6,
            image: (() => {
              const raw =
                p.image ||
                p.img ||
                (Array.isArray(p.images) ? p.images[0] : "") ||
                p.imageUrl ||
                p.thumbnail ||
                "";
              return typeof raw === "string" ? raw.trim() : "";
            })(),
            gender: Array.isArray(p.gender) ? p.gender : ["Unisex"],
            colors: Array.isArray(p.colors) ? p.colors : ["Black"],
            sizes:
              Array.isArray(p.sizes) && p.sizes.length > 0
                ? p.sizes
                : /shoe|footwear|sneaker|running|trainer|boot|sandal|slide|air max|jordan|dunk|ultraboost/i.test(
                    `${p.category || ""} ${p.name || p.title || ""}`
                  )
                ? ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"]
                : ["S", "M", "L", "XL", "XXL"],
          };
        });
        setDbProducts(normalized);
      })
      .catch(() => {
        // Fallback to staticProducts if backend is unreachable
      })
      .finally(() => {
        clearTimeout(timeoutId);
        if (!cancelled) setIsLoadingProducts(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [brandId, meta.name]);

  const products = dbProducts || staticProducts;

  // Filter States
  const [activeTab, setActiveTab] = useState("All");
  const [selectedGenders, setSelectedGenders] = useState([]);
  const [maxPrice, setMaxPrice] = useState(meta.defaultPrice || 15000);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [minDiscount, setMinDiscount] = useState(0);
  const [selectedRating, setSelectedRating] = useState(null);
  const [sortBy, setSortBy] = useState("rec");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20; // 5 rows on 4-col grid, ~6-7 rows on 3-col grid

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
      }
    };
    if (isDrawerOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen]);

  // Reset all filters
  const handleResetFilters = () => {
    setActiveTab("All");
    setSelectedGenders([]);
    setMaxPrice(meta.maxPrice);
    setSelectedColors([]);
    setSelectedSizes([]);
    setMinDiscount(0);
    setSelectedRating(null);
    setSortBy("rec");
  };

  // Toggle helpers
  const toggleArrayItem = (setter, item) => {
    setter((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Tab filter
        if (activeTab !== "All" && (p.category || "").toLowerCase() !== activeTab.toLowerCase()) {
          return false;
        }

        // Gender filter (case-insensitive + checks product name/category)
        if (selectedGenders.length > 0) {
          const hay = `${p.gender.join(" ")} ${p.name} ${p.category}`.toLowerCase();
          const matched = selectedGenders.some((g) => {
            const gl = g.toLowerCase();
            if (gl === "men") return /\bmen\b|\bmens\b|\bmen's\b/.test(hay) || p.gender.some((x) => x.toLowerCase() === "unisex");
            if (gl === "women") return /\bwomen\b|\bwomens\b|\bwomen's\b/.test(hay) || p.gender.some((x) => x.toLowerCase() === "unisex");
            return hay.includes(gl);
          });
          if (!matched) return false;
        }

        // Color filter (case-insensitive + checks product name)
        if (selectedColors.length > 0) {
          const hay = `${p.colors.join(" ")} ${p.name}`.toLowerCase();
          if (!selectedColors.some((c) => hay.includes(c.toLowerCase()))) {
            return false;
          }
        }

        // Size filter (matches "UK 7" with "7" or "M" with "m")
        if (selectedSizes.length > 0) {
          const normSizes = p.sizes.map((s) => s.toLowerCase().replace(/^uk\s*/i, "").trim());
          const matched = selectedSizes.some((s) => {
            const ns = s.toLowerCase().replace(/^uk\s*/i, "").trim();
            return normSizes.includes(ns);
          });
          if (!matched) return false;
        }

        // Price filter
        if (p.price > maxPrice) {
          return false;
        }

        // Discount filter
        if (p.discount < minDiscount) {
          return false;
        }

        // Rating filter
        if (selectedRating && p.rating < Number(selectedRating)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "lo") return a.price - b.price;
        if (sortBy === "hi") return b.price - a.price;
        if (sortBy === "off") return b.discount - a.discount;
        if (sortBy === "rate") return b.rating - a.rating;
        return a.id - b.id; // "rec" default
      });
  }, [
    products,
    activeTab,
    selectedGenders,
    selectedColors,
    selectedSizes,
    maxPrice,
    minDiscount,
    selectedRating,
    sortBy,
  ]);

  // Reset to page 1 whenever filters or brand change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    brandId,
    activeTab,
    selectedGenders,
    selectedColors,
    selectedSizes,
    maxPrice,
    minDiscount,
    selectedRating,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    requestAnimationFrame(() => {
      const el = document.querySelector(".brand-store-main");
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  };

  // Build visible page numbers (e.g. 1, 2, 3, 4, 5 ... 13)
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  // Add to cart with visual confirmation
  const handleAdd = (product) => {
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.mrp,
      image: product.image,
      category: product.category,
      brand: meta.name,
    });
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId(null);
    }, 1500);
  };

  return (
    <div
      className={`brand-store-root ${isDrawerOpen ? "is-drawer-open" : ""}`}
      data-brand={brandId.toLowerCase()}
      style={{
        "--brand": meta.color,
        "--brand-soft": meta.brandSoft,
      }}
    >
      {/* Top Breadcrumb Bar */}
      <div className="brand-store-top">
        <button
          type="button"
          className="brand-store-back-btn"
          onClick={onBack}
          aria-label="Back to brands"
        >
          <ArrowLeft size={15} />
          <span>Brands</span>
        </button>

        <div className="brand-store-crumb">
          <button
            type="button"
            className="brand-store-crumb-link"
            onClick={onBack}
          >
            Home
          </button>{" "}
          /{" "}
          <button
            type="button"
            className="brand-store-crumb-link"
            onClick={onBack}
          >
            Brands
          </button>{" "}
          / <b>{meta.name}</b>
        </div>

        <span className="brand-store-verified-pill">{meta.verifiedLabel}</span>
      </div>

      {/* Hero Banner */}
      <section className="brand-store-hero">
        <div className="brand-store-hero-bg-accent"></div>
        <div className="brand-store-hero-text">
          <h1 className="display">{meta.name}</h1>
          <p>{meta.tagline}</p>
        </div>
        <div className="brand-store-badges">
          {meta.badges.map((b, idx) => (
            <span key={idx} className="brand-store-badge">
              {b}
            </span>
          ))}
        </div>
      </section>

      {/* Collection Tabs */}
      <nav className="brand-store-tabs" aria-label="Collections">
        {meta.tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`brand-store-tab ${activeTab === tab ? "is-active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* 2-Column Layout */}
      <div className="brand-store-layout">
        {/* Sticky Aside Filter Sidebar */}
        <aside className="brand-store-aside" aria-label="Product Filters">
          <header>
            <h2>Filters</h2>
            <button
              type="button"
              className="brand-store-clear-btn"
              onClick={handleResetFilters}
            >
              Clear all
            </button>
          </header>

          {/* Shop For (Gender / Audience) */}
          <details className="brand-store-details" open>
            <summary className="brand-store-summary">Shop for</summary>
            <div className="brand-store-opts">
              {meta.genders.map((g) => {
                const isActive = selectedGenders.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    className={`brand-store-pill ${isActive ? "is-active" : ""}`}
                    onClick={() => toggleArrayItem(setSelectedGenders, g)}
                    aria-pressed={isActive}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </details>

          {/* Price Range Slider */}
          <details className="brand-store-details" open>
            <summary className="brand-store-summary">Price</summary>
            <div className="brand-store-range">
              <input
                type="range"
                min={meta.minPrice}
                max={meta.maxPrice}
                step={meta.maxPrice > 50000 ? 1000 : 100}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum price filter"
              />
              <div className="brand-store-range-out">
                Up to <output>₹{maxPrice.toLocaleString("en-IN")}</output>
              </div>
            </div>
          </details>

          {/* Colors */}
          <details className="brand-store-details" open>
            <summary className="brand-store-summary">Colour</summary>
            <div className="brand-store-swatches">
              {Object.entries(meta.colors).map(([colorName, hex]) => {
                const isActive = selectedColors.includes(colorName);
                return (
                  <button
                    key={colorName}
                    type="button"
                    className={`brand-store-sw ${isActive ? "is-active" : ""}`}
                    style={{ backgroundColor: hex }}
                    title={colorName}
                    aria-label={colorName}
                    aria-pressed={isActive}
                    onClick={() => toggleArrayItem(setSelectedColors, colorName)}
                  />
                );
              })}
            </div>
          </details>

          {/* Sizes */}
          <details className="brand-store-details">
            <summary className="brand-store-summary">Size</summary>
            <div className="brand-store-opts">
              {meta.sizes.map((s) => {
                const isActive = selectedSizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    className={`brand-store-pill ${isActive ? "is-active" : ""}`}
                    onClick={() => toggleArrayItem(setSelectedSizes, s)}
                    aria-pressed={isActive}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </details>

          {/* Minimum Discount */}
          <details className="brand-store-details" open>
            <summary className="brand-store-summary">Minimum discount</summary>
            <div className="brand-store-seg">
              {[
                { label: "Any", val: 0 },
                { label: "20%", val: 20 },
                { label: "30%", val: 30 },
                { label: "40%", val: 40 },
              ].map((seg) => (
                <button
                  key={seg.val}
                  type="button"
                  className={minDiscount === seg.val ? "is-active" : ""}
                  onClick={() => setMinDiscount(seg.val)}
                  aria-pressed={minDiscount === seg.val}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </details>

          {/* Rating */}
          <details className="brand-store-details">
            <summary className="brand-store-summary">Rating</summary>
            <div className="brand-store-opts">
              {["4", "4.5"].map((r) => {
                const isActive = selectedRating === r;
                return (
                  <button
                    key={r}
                    type="button"
                    className={`brand-store-pill ${isActive ? "is-active" : ""}`}
                    onClick={() =>
                      setSelectedRating(isActive ? null : r)
                    }
                    aria-pressed={isActive}
                  >
                    {r}★ &amp; up
                  </button>
                );
              })}
            </div>
          </details>
        </aside>

        {/* Mobile Scrim Backdrop */}
        <div
          className="brand-store-scrim"
          onClick={() => setIsDrawerOpen(false)}
          aria-hidden="true"
        ></div>

        {/* Main Content Area */}
        <main className="brand-store-main">
          {/* Top Results Bar */}
          <div className="brand-store-bar">
            <div className="brand-store-bar-left">
              <button
                type="button"
                className="brand-store-fbtn"
                onClick={() => setIsDrawerOpen(true)}
              >
                <SlidersHorizontal size={15} />
                <span>Filters</span>
              </button>

              <div className="brand-store-count">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "item" : "items"}
              </div>
            </div>

            <div className="brand-store-sort-wrap">
              <label htmlFor="brand-sort-select">Sort by</label>
              <select
                id="brand-sort-select"
                className="brand-store-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="rec">Recommended</option>
                <option value="lo">Price: low to high</option>
                <option value="hi">Price: high to low</option>
                <option value="off">Biggest discount</option>
                <option value="rate">Top rated</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {isLoadingProducts ? (
            <div className="brand-store-grid">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="brand-store-card"
                  style={{ height: "380px", background: "#f1f5f9", borderRadius: "16px" }}
                />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <>
              <div className="brand-store-grid">
                {paginatedProducts.map((p, idx) => {
                const isWishlisted = wishlist.some((item) => item.id === p.id);
                const isAdded = addedId === p.id;

                return (
                  <article
                    className="brand-store-card"
                    key={`${p.id}-${idx}`}
                    onClick={() =>
                      onSelectProduct?.({
                        ...p,
                        brand: meta.name,
                        originalPrice: p.mrp,
                      })
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectProduct?.({
                          ...p,
                          brand: meta.name,
                          originalPrice: p.mrp,
                        });
                      }
                    }}
                  >
                    <div
                      className="brand-store-tile"
                      style={{
                        "--focus-x": p.imageFocus?.x || "50%",
                        "--focus-y": p.imageFocus?.y || "30%",
                        "--img-zoom": p.imageZoom || 1,
                      }}
                    >
                      <img
                        src={p.image || "/images/nike-spotlight.avif"}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/nike-spotlight.avif";
                        }}
                      />
                      {p.discount > 0 && (
                        <span className="brand-store-off">
                          {p.discount}% off
                        </span>
                      )}
                      <span className="brand-store-view-hint">
                        5 Angles • Quick View
                      </span>
                      <button
                        type="button"
                        className={`brand-store-heart ${isWishlisted ? "is-active" : ""}`}
                        aria-pressed={isWishlisted}
                        aria-label={`Save ${p.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist({
                            id: p.id,
                            name: p.name,
                            price: p.price,
                            originalPrice: p.mrp,
                            image: p.image,
                            category: p.category,
                            brand: meta.name,
                          });
                        }}
                      >
                        <Heart
                          size={18}
                          color={isWishlisted ? "#e11d48" : "currentColor"}
                          fill={isWishlisted ? "#e11d48" : "none"}
                        />
                      </button>
                    </div>

                    <div className="brand-store-info">
                      <div className="brand-store-cat-row">
                        <span className="brand-store-cat">
                          {p.category} · {p.colors.join(", ")}
                        </span>
                        <span className="brand-store-rate">
                          ★ {p.rating}
                        </span>
                      </div>

                      <h3 className="brand-store-title">{p.name}</h3>

                      <div className="brand-store-price-row">
                        <b>₹{p.price.toLocaleString("en-IN")}</b>
                        {p.mrp > p.price && (
                          <s>₹{p.mrp.toLocaleString("en-IN")}</s>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`brand-store-add-btn ${isAdded ? "is-added" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdd(p);
                        }}
                      >
                        {isAdded ? (
                          <>
                            <Check size={16} /> Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={16} /> Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
              </div>

              {/* E-commerce Pagination Bar */}
              {totalPages > 1 && (
                <nav className="brand-pagination" aria-label="Product pages">
                  <button
                    type="button"
                    className="brand-page-btn brand-page-nav"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    &larr; Prev
                  </button>

                  <div className="brand-page-numbers">
                    {getPageNumbers().map((page, idx) =>
                      page === "..." ? (
                        <span key={`ellipsis-${idx}`} className="brand-page-ellipsis">
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          type="button"
                          className={`brand-page-btn ${
                            currentPage === page ? "is-active" : ""
                          }`}
                          aria-current={currentPage === page ? "page" : undefined}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="brand-page-btn brand-page-nav"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next &rarr;
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="brand-store-empty">
              <h3>No items match these filters</h3>
              <p>Try adjusting your price range or clearing a filter.</p>
              <button
                type="button"
                className="brand-store-reset-btn"
                onClick={handleResetFilters}
              >
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default BrandStorePage;
