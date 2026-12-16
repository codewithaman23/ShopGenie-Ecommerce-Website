import { useState, useEffect, useCallback } from "react";
import "./SearchResultsPage.css";
import { ShoppingBag, Heart, Check, ArrowLeft, RefreshCw } from "lucide-react";

const BRAND_OPTIONS = ["Nike", "Adidas", "H&M", "Levi's", "Zara", "Samsung", "Puma", "Sony"];
const COLOR_OPTIONS = ["Black", "White", "Blue", "Red", "Grey", "Green"];
const SIZE_OPTIONS = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "S", "M", "L", "XL"];

export default function SearchResultsPage({
  query = "",
  onSearchQueryChange,
  onBackToHome,
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onSelectProduct,
  onNavigateCategory,
}) {
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [didYouMean, setDidYouMean] = useState(null);
  const [popularProducts, setPopularProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [addedId, setAddedId] = useState(null);

  // Filters & URL sync
  const [brand, setBrand] = useState(() => new URLSearchParams(window.location.search).get("brand") || "");
  const [maxPrice, setMaxPrice] = useState(() => Number(new URLSearchParams(window.location.search).get("maxPrice")) || 50000);
  const [color, setColor] = useState(() => new URLSearchParams(window.location.search).get("color") || "");
  const [size, setSize] = useState(() => new URLSearchParams(window.location.search).get("size") || "");
  const [rating, setRating] = useState(() => new URLSearchParams(window.location.search).get("rating") || "");
  const [inStock, setInStock] = useState(() => new URLSearchParams(window.location.search).get("inStock") === "true");
  const [sortBy, setSortBy] = useState(() => new URLSearchParams(window.location.search).get("sortBy") || "relevance");
  const [page, setPage] = useState(() => Number(new URLSearchParams(window.location.search).get("page")) || 1);

  const syncUrl = useCallback(
    (overrides = {}) => {
      const params = new URLSearchParams();
      const qVal = overrides.q !== undefined ? overrides.q : query;
      if (qVal) params.set("q", qVal);
      const b = overrides.brand !== undefined ? overrides.brand : brand;
      if (b) params.set("brand", b);
      const mp = overrides.maxPrice !== undefined ? overrides.maxPrice : maxPrice;
      if (mp < 50000) params.set("maxPrice", String(mp));
      const c = overrides.color !== undefined ? overrides.color : color;
      if (c) params.set("color", c);
      const s = overrides.size !== undefined ? overrides.size : size;
      if (s) params.set("size", s);
      const r = overrides.rating !== undefined ? overrides.rating : rating;
      if (r) params.set("rating", r);
      const ins = overrides.inStock !== undefined ? overrides.inStock : inStock;
      if (ins) params.set("inStock", "true");
      const sb = overrides.sortBy !== undefined ? overrides.sortBy : sortBy;
      if (sb && sb !== "relevance") params.set("sortBy", sb);
      const pg = overrides.page !== undefined ? overrides.page : page;
      if (pg > 1) params.set("page", String(pg));

      const nextUrl = `/search?${params.toString()}`;
      window.history.replaceState({}, "", nextUrl);
    },
    [query, brand, maxPrice, color, size, rating, inStock, sortBy, page]
  );

  const fetchResults = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (brand) params.set("brand", brand);
      if (maxPrice < 50000) params.set("maxPrice", String(maxPrice));
      if (color) params.set("color", color);
      if (size) params.set("size", size);
      if (rating) params.set("rating", rating);
      if (inStock) params.set("inStock", "true");
      if (sortBy) params.set("sortBy", sortBy);
      params.set("page", String(page));
      params.set("limit", "20");

      const res = await fetch(`/api/search?${params.toString()}`);
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      const data = await res.json();

      setProducts(data.products || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
      setDidYouMean(data.didYouMean || null);

      if ((data.totalCount || 0) === 0) {
        const popRes = await fetch("/api/search?sortBy=rating&limit=4");
        if (popRes.ok) {
          const popData = await popRes.json();
          setPopularProducts(popData.products || []);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not load search results.");
    } finally {
      setIsLoading(false);
    }
  }, [query, brand, maxPrice, color, size, rating, inStock, sortBy, page]);

  useEffect(() => {
    syncUrl();
    fetchResults();
  }, [fetchResults, syncUrl]);

  const handleClearFilters = () => {
    setBrand("");
    setMaxPrice(50000);
    setColor("");
    setSize("");
    setRating("");
    setInStock(false);
    setSortBy("relevance");
    setPage(1);
  };

  const handleAdd = (p) => {
    onAddToCart?.(p);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="srp-root">
      <div className="srp-topbar">
        <button type="button" className="srp-back-btn" onClick={onBackToHome}>
          <ArrowLeft size={16} /> Back to Home
        </button>
        <div className="srp-heading-wrap">
          <h1>
            {isLoading
              ? `Searching for "${query || "all products"}"...`
              : `Showing ${totalCount} results for '${query || "all products"}'`}
          </h1>
        </div>
        <div className="srp-sort-wrap">
          <label htmlFor="srp-sort">Sort by:</label>
          <select
            id="srp-sort"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      <div className="srp-layout">
        {/* Left Sidebar Filters */}
        <aside className="srp-aside">
          <div className="srp-aside-head">
            <h3>Filters</h3>
            <button type="button" onClick={handleClearFilters}>
              Clear all
            </button>
          </div>

          <div className="srp-filter-group">
            <h4>Brand</h4>
            {BRAND_OPTIONS.map((b) => (
              <label key={b} className="srp-check">
                <input
                  type="radio"
                  name="srp-brand"
                  checked={brand.toLowerCase() === b.toLowerCase()}
                  onChange={() => {
                    setBrand(brand.toLowerCase() === b.toLowerCase() ? "" : b.toLowerCase());
                    setPage(1);
                  }}
                />
                <span>{b}</span>
              </label>
            ))}
          </div>

          <div className="srp-filter-group">
            <h4>Max Price: ₹{maxPrice.toLocaleString("en-IN")}</h4>
            <input
              type="range"
              min={500}
              max={50000}
              step={500}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
            />
          </div>

          <div className="srp-filter-group">
            <h4>Color</h4>
            <div className="srp-pills">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={color === c ? "is-active" : ""}
                  onClick={() => {
                    setColor(color === c ? "" : c);
                    setPage(1);
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="srp-filter-group">
            <h4>Size</h4>
            <div className="srp-pills">
              {SIZE_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={size === s ? "is-active" : ""}
                  onClick={() => {
                    setSize(size === s ? "" : s);
                    setPage(1);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="srp-filter-group">
            <h4>Minimum Rating</h4>
            {[4, 3].map((r) => (
              <label key={r} className="srp-check">
                <input
                  type="radio"
                  name="srp-rating"
                  checked={rating === String(r)}
                  onChange={() => {
                    setRating(rating === String(r) ? "" : String(r));
                    setPage(1);
                  }}
                />
                <span>{r}★ &amp; above</span>
              </label>
            ))}
          </div>

          <div className="srp-filter-group">
            <label className="srp-check">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => {
                  setInStock(e.target.checked);
                  setPage(1);
                }}
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Main Results */}
        <main className="srp-main">
          {errorMsg ? (
            <div className="srp-error-box">
              <h3>Something went wrong</h3>
              <p>{errorMsg}</p>
              <button type="button" className="srp-retry-btn" onClick={fetchResults}>
                <RefreshCw size={15} /> Retry Search
              </button>
            </div>
          ) : isLoading ? (
            <div className="srp-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="srp-skeleton-card" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="srp-grid">
                {products.map((p) => {
                  const isWishlisted = wishlist.some((w) => w.id === p.id);
                  const isAdded = addedId === p.id;
                  return (
                    <article
                      key={p.id}
                      className="srp-card"
                      onClick={() => onSelectProduct?.(p)}
                    >
                      <div className="srp-img-wrap">
                        <img src={p.image} alt={p.name} loading="lazy" />
                        <button
                          type="button"
                          className={`srp-heart ${isWishlisted ? "is-active" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist?.(p);
                          }}
                        >
                          <Heart
                            size={16}
                            fill={isWishlisted ? "#e11d48" : "none"}
                            color={isWishlisted ? "#e11d48" : "currentColor"}
                          />
                        </button>
                      </div>
                      <div className="srp-card-body">
                        <div className="srp-meta">
                          <span>{p.brand}</span>
                          <span>★ {p.rating}</span>
                        </div>
                        <h3>{p.name}</h3>
                        <div className="srp-price">
                          <b>₹{Number(p.price).toLocaleString("en-IN")}</b>
                          {p.originalPrice > p.price && (
                            <s>₹{Number(p.originalPrice).toLocaleString("en-IN")}</s>
                          )}
                        </div>
                        <button
                          type="button"
                          className={`srp-add-btn ${isAdded ? "is-added" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdd(p);
                          }}
                        >
                          {isAdded ? (
                            <>
                              <Check size={15} /> Added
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

              {totalPages > 1 && (
                <div className="srp-pagination">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    &larr; Prev
                  </button>
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next &rarr;
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="srp-empty">
              <h2>No results for &lsquo;{query}&rsquo;</h2>
              {didYouMean && (
                <p className="srp-did-you-mean">
                  Did you mean{" "}
                  <button
                    type="button"
                    onClick={() => {
                      onSearchQueryChange?.(didYouMean);
                      setPage(1);
                    }}
                  >
                    {didYouMean}
                  </button>
                  ?
                </p>
              )}
              <div className="srp-cat-links">
                <button type="button" onClick={() => onNavigateCategory?.("Footwear")}>
                  Browse Footwear
                </button>
                <button type="button" onClick={() => onNavigateCategory?.("Apparel")}>
                  Browse Apparel
                </button>
                <button type="button" onClick={() => onNavigateCategory?.("Electronics")}>
                  Browse Electronics
                </button>
              </div>
              {popularProducts.length > 0 && (
                <>
                  <h3>Popular Products</h3>
                  <div className="srp-grid">
                    {popularProducts.map((p) => (
                      <article
                        key={p.id}
                        className="srp-card"
                        onClick={() => onSelectProduct?.(p)}
                      >
                        <div className="srp-img-wrap">
                          <img src={p.image} alt={p.name} />
                        </div>
                        <div className="srp-card-body">
                          <h3>{p.name}</h3>
                          <div className="srp-price">
                            <b>₹{Number(p.price).toLocaleString("en-IN")}</b>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
