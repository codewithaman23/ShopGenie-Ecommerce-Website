import { useState, useMemo } from "react";
import "./LovedByShoppers.css";
import { lovedByShoppersProducts } from "../data/homeData.js";
import { Heart, ShoppingBag, ArrowRight, Check, Sparkles, Eye } from "lucide-react";

const filterTabs = ["All", "Fashion", "Electronics", "Home & Living", "Beauty"];

function LovedByShoppers({
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onExploreAll,
  onSelectProduct,
}) {
  const [activeTab, setActiveTab] = useState("All");
  const [addedId, setAddedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const filteredItems = useMemo(() => {
    if (activeTab === "All") return lovedByShoppersProducts.slice(0, 4);
    return lovedByShoppersProducts
      .filter((item) => item.category === activeTab)
      .slice(0, 4);
  }, [activeTab]);

  const handleAdd = (product) => {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId(null);
    }, 1500);
  };

  return (
    <section className="loved-shoppers-section" id="loved-shoppers-section">
      <div className="loved-shoppers-container">
        {/* Header */}
        <div className="loved-header">
          <div className="loved-header-left">
            <span className="loved-eyebrow">CUSTOMER FAVORITES</span>
            <h2>Loved by shoppers</h2>
          </div>

          <button
            type="button"
            className="loved-view-all-link"
            onClick={onExploreAll}
          >
            <span>View all</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="loved-tabs-bar">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`loved-tab-pill ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* 4 Enhanced Showcase Product Cards */}
        <div className="loved-products-grid">
          {filteredItems.map((product) => {
            const isWishlisted = wishlist.some((item) => item.id === product.id);
            const isAdded = addedId === product.id;
            const isHovered = hoveredId === product.id;

            return (
              <article
                className="loved-product-card"
                key={product.id}
                onMouseEnter={() => setHoveredId(product.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectProduct?.(product)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectProduct?.(product);
                  }
                }}
              >
                {/* Enhanced Orbital Stage with Dual Image Crossfade */}
                <div className="loved-image-wrapper">
                  {/* Outer Concentric Glow Ring */}
                  <div
                    className="loved-concentric-halo"
                    style={{
                      boxShadow: `0 0 45px ${product.haloColor}`,
                      borderColor: product.circleColor,
                    }}
                  ></div>

                  {/* Inner Solid Floating Circle */}
                  <div
                    className="loved-circle-bg"
                    style={{ backgroundColor: product.circleColor }}
                  ></div>

                  {/* Floating Tag */}
                  <span className="loved-curated-badge">{product.tag}</span>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    className={`loved-wishlist-btn ${
                      isWishlisted ? "active-wishlist" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product);
                    }}
                    aria-label="Wishlist toggle"
                  >
                    <Heart
                      size={16}
                      fill={isWishlisted ? "#ef4444" : "none"}
                      color={isWishlisted ? "#ef4444" : "#111827"}
                    />
                  </button>

                  {/* Dual Image Crossfader (Studio Cutout + Lifestyle on hover) */}
                  <div className="loved-img-flipper">
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`loved-product-img primary ${
                        isHovered && product.hoverImage ? "fade-out" : ""
                      }`}
                    />
                    {product.hoverImage && (
                      <img
                        src={product.hoverImage}
                        alt={`${product.name} in lifestyle`}
                        className={`loved-product-img lifestyle ${
                          isHovered ? "fade-in" : ""
                        }`}
                      />
                    )}
                  </div>

                  {/* Hover Quick Peek Pill */}
                  <div className="loved-hover-pill">
                    <Eye size={12} />
                    <span>{isHovered ? "Lifestyle View" : "Quick View"}</span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="loved-info">
                  <div className="loved-top-row">
                    <span className="loved-cat-label">{product.category}</span>
                    <span className="loved-brand-name">{product.brand}</span>
                  </div>

                  <h3 className="loved-title">{product.name}</h3>

                  {/* Product Feature / Craftsmanship Spec */}
                  {product.featureTag && (
                    <div className="loved-feature-spec">
                      <Sparkles size={11} className="sparkle-gold" />
                      <span>{product.featureTag}</span>
                    </div>
                  )}

                  <div className="loved-rating-row">
                    <span className="loved-stars">★ {product.rating}</span>
                    <span className="loved-count">({product.reviews} reviews)</span>
                  </div>

                  <div className="loved-price-row">
                    <span className="loved-price">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <span className="loved-orig-price">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`loved-add-btn ${isAdded ? "added" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdd(product);
                    }}
                  >
                    {isAdded ? (
                      <>
                        <Check size={15} /> Added to Cart!
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={15} /> Add to cart
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default LovedByShoppers;
