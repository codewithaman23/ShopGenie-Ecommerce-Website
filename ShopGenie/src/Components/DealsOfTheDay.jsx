import { useState, useEffect } from "react";
import "./DealsOfTheDay.css";
import { dealsOfTheDay } from "../data/homeData.js";
import { Heart, ShoppingBag, ArrowRight, Check, Clock, Eye } from "lucide-react";

function DealsOfTheDay({
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onExploreAll,
  onSelectProduct,
}) {
  // Live ticking countdown timer: Hours, Minutes, Seconds
  const [timeLeft, setTimeLeft] = useState({
    hours: 8,
    minutes: 42,
    seconds: 19,
  });
  const [addedId, setAddedId] = useState(null);
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [selectedSwatches, setSelectedSwatches] = useState({});

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 8, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAdd = (product) => {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId(null);
    }, 1500);
  };

  const handleSwatchClick = (e, dealId, swatchName) => {
    e.stopPropagation();
    setSelectedSwatches((prev) => ({ ...prev, [dealId]: swatchName }));
  };

  const formatNum = (num) => String(num).padStart(2, "0");

  return (
    <section className="deals-day-section" id="deals-section">
      <div className="deals-day-container">
        {/* Header with Countdown Timer */}
        <div className="deals-header">
          <div className="deals-header-left">
            <span className="deals-eyebrow">LIMITED TIME</span>
            <h2>Deals of the day</h2>
          </div>

          <div className="deals-header-right">
            {/* Live Countdown Box */}
            <div className="countdown-box" title="Deal expires soon!">
              <Clock size={16} className="clock-icon" />
              <span className="countdown-label">Ends in</span>
              <div className="timer-blocks">
                <span className="time-digit">{formatNum(timeLeft.hours)}</span>
                <span className="time-colon">:</span>
                <span className="time-digit">{formatNum(timeLeft.minutes)}</span>
                <span className="time-colon">:</span>
                <span className="time-digit">{formatNum(timeLeft.seconds)}</span>
              </div>
            </div>

            <button
              type="button"
              className="deals-view-all-link"
              onClick={onExploreAll}
            >
              <span>View all deals</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* 4 Cards Grid */}
        <div className="deals-grid">
          {dealsOfTheDay.map((deal) => {
            const isWishlisted = wishlist.some((item) => item.id === deal.id);
            const isAdded = addedId === deal.id;
            const isHovered = hoveredCardId === deal.id;
            const activeSwatch =
              selectedSwatches[deal.id] || deal.swatches[0]?.name;

            return (
              <article
                className="deal-card"
                key={deal.id}
                onMouseEnter={() => setHoveredCardId(deal.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                onClick={() => onSelectProduct?.(deal)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectProduct?.(deal);
                  }
                }}
              >
                {/* Enhanced Interactive Stage for Product Image */}
                <div
                  className="deal-interactive-stage"
                  style={{ backgroundColor: deal.accentColor }}
                >
                  {/* Floating Top Badge */}
                  <span className="deal-badge-pill">{deal.badge}</span>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    className={`deal-wishlist-btn ${
                      isWishlisted ? "active-wishlist" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(deal);
                    }}
                    aria-label="Wishlist toggle"
                  >
                    <Heart
                      size={16}
                      fill={isWishlisted ? "#ef4444" : "none"}
                      color={isWishlisted ? "#ef4444" : "#111827"}
                    />
                  </button>

                  {/* Dual Image Presentation: Primary studio + Hover angle */}
                  <div className="deal-image-flipper">
                    <img
                      src={deal.image}
                      alt={deal.name}
                      className={`deal-img primary-img ${
                        isHovered && deal.hoverImage ? "fade-out" : ""
                      }`}
                    />
                    {deal.hoverImage && (
                      <img
                        src={deal.hoverImage}
                        alt={`${deal.name} lifestyle`}
                        className={`deal-img hover-img ${
                          isHovered ? "fade-in" : ""
                        }`}
                      />
                    )}
                  </div>

                  {/* Interactive Floating Quick-Action Bar */}
                  <div className="deal-stage-overlay">
                    <span className="stage-view-pill">
                      <Eye size={12} />
                      <span>{isHovered ? "Alternate View" : "Hover for 360°"}</span>
                    </span>
                  </div>

                  {/* Organic Stage Glow Pedestal */}
                  <div className="stage-glow-pedestal"></div>
                </div>

                {/* Deal Info */}
                <div className="deal-info">
                  <div className="deal-meta-top">
                    <span className="deal-category">{deal.category}</span>
                    <span className="deal-brand-pill">{deal.brand}</span>
                  </div>

                  <h3 className="deal-title">{deal.name}</h3>

                  <div className="deal-rating-row">
                    <span className="deal-stars">★ {deal.rating}</span>
                    <span className="deal-reviews">({deal.reviews} reviews)</span>
                  </div>

                  {/* Color Swatches Selector */}
                  <div className="deal-swatches-row">
                    <span className="swatches-label">Color:</span>
                    <div className="swatches-dots">
                      {deal.swatches.map((swatch) => (
                        <button
                          key={swatch.name}
                          type="button"
                          className={`swatch-dot ${
                            activeSwatch === swatch.name ? "active-swatch" : ""
                          }`}
                          style={{ backgroundColor: swatch.color }}
                          title={swatch.name}
                          onClick={(e) =>
                            handleSwatchClick(e, deal.id, swatch.name)
                          }
                        />
                      ))}
                    </div>
                    <span className="active-swatch-name">{activeSwatch}</span>
                  </div>

                  {/* Scarcity / Stock Urgency Indicator */}
                  <div className="deal-stock-bar">
                    <div className="stock-info">
                      <span className="stock-text">
                        ⚡ Only {deal.stockLeft} left in stock
                      </span>
                    </div>
                    <div className="stock-track">
                      <div
                        className="stock-progress"
                        style={{ width: `${(deal.stockLeft / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="deal-pricing-row">
                    <span className="deal-current-price">
                      ₹{deal.price.toLocaleString("en-IN")}
                    </span>
                    <span className="deal-original-price">
                      ₹{deal.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`deal-add-btn ${isAdded ? "added" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAdd(deal);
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

export default DealsOfTheDay;
