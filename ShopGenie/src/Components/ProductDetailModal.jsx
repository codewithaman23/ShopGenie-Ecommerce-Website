import { useState, useEffect, useMemo } from "react";
import "./ProductDetailModal.css";
import { getProductGallery } from "../data/productDetailsData.js";
import {
  X,
  Heart,
  ShoppingBag,
  Zap,
  Check,
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  onBuyNow,
}) {
  const images = useMemo(() => getProductGallery(product), [product]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeAngle = images[activeImageIndex] || images[0] || {};
  const [selectedSize, setSelectedSize] = useState(
    product?.sizes?.[0] || "Standard"
  );
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeMessage, setPincodeMessage] = useState(null);
  const [isAdded, setIsAdded] = useState(false);

  // Close on Escape & Arrow navigation for gallery
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Lock body scroll
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [onClose, images.length]);

  if (!product) return null;

  const isWishlisted = wishlist.some((item) => item.id === product.id);

  const brandAccent =
    product.badgeColor ||
    (product.brand?.toLowerCase() === "nike"
      ? "#ea580c"
      : product.brand?.toLowerCase() === "apple"
      ? "#4f46e5"
      : product.brand?.toLowerCase() === "zara"
      ? "#db2777"
      : product.brand?.toLowerCase() === "samsung"
      ? "#0369a1"
      : product.brand?.toLowerCase() === "puma"
      ? "#059669"
      : product.brand?.toLowerCase() === "sony"
      ? "#7c3aed"
      : "#ea580c");

  const originalPrice = product.mrp || product.originalPrice || Math.round(product.price * 1.35);
  const discountPercent =
    product.discount ||
    (originalPrice > product.price
      ? Math.round((1 - product.price / originalPrice) * 100)
      : 0);

  const savings = originalPrice - product.price;

  // Add to cart handler
  const handleAdd = () => {
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: originalPrice,
      image: activeAngle.src || images[0]?.src || product.image,
      category: product.category,
      brand: product.brand,
      quantity,
      selectedSize,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  // Buy now handler
  const handleBuy = () => {
    if (onBuyNow) {
      onBuyNow({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: originalPrice,
        image: activeAngle.src || images[0]?.src || product.image,
        category: product.category,
        brand: product.brand,
        quantity,
        selectedSize,
      });
    } else {
      handleAdd();
    }
  };

  // Check Pincode Delivery
  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode.trim().length === 6 && /^\d+$/.test(pincode.trim())) {
      setPincodeMessage({
        success: true,
        text: `Standard Delivery to ${pincode} by Friday • Cash on delivery available`,
      });
    } else {
      setPincodeMessage({
        success: false,
        text: "Please enter a valid 6-digit Indian pincode",
      });
    }
  };

  return (
    <div
      className="pdm-backdrop"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      style={{ "--brand-accent": brandAccent }}
    >
      <div className="pdm-dialog" data-lenis-prevent>
        {/* Close Button */}
        <button
          type="button"
          className="pdm-close-btn"
          onClick={onClose}
          aria-label="Close product preview"
        >
          <X size={20} />
        </button>

        {/* LEFT COLUMN: Main Image & 5 Related Images Gallery Below */}
        <div className="pdm-media-col">
          {/* Main Display Image */}
          <div className="pdm-main-image-stage">
            <div className="pdm-main-img-viewport">
              <img
                src={activeAngle.src || product.image}
                alt={`${product.name} - ${activeAngle.label || "View"}`}
                style={activeAngle.style}
                className="pdm-stage-img"
                loading="eager"
              />
            </div>

            {/* Quick Arrow Controls for gallery cycling */}
            <button
              type="button"
              className="pdm-stage-nav pdm-stage-prev"
              onClick={() =>
                setActiveImageIndex((prev) =>
                  prev > 0 ? prev - 1 : images.length - 1
                )
              }
              aria-label="Previous product position"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              className="pdm-stage-nav pdm-stage-next"
              onClick={() =>
                setActiveImageIndex((prev) =>
                  prev < images.length - 1 ? prev + 1 : 0
                )
              }
              aria-label="Next product position"
            >
              <ChevronRight size={20} />
            </button>

            {product.brand && (
              <span className="pdm-brand-badge">{product.brand}</span>
            )}

            {discountPercent > 0 && (
              <span className="pdm-discount-badge">
                {discountPercent}% OFF
              </span>
            )}

            <span className="pdm-angle-hint">
              {activeAngle.label || `Angle ${activeImageIndex + 1} of 5`}
            </span>
          </div>

          {/* 5 POSITIONS GALLERY STRIP (Directly Below Main Image - Exact Same Product) */}
          <div className="pdm-gallery-section">
            <div className="pdm-gallery-header">
              <span>
                <b>5 Positions of this product</b> • Tap to inspect
              </span>
              <span style={{ color: brandAccent }}>
                Angle {activeImageIndex + 1}/5: {activeAngle.shortLabel || activeAngle.label}
              </span>
            </div>

            <div className="pdm-gallery-strip" role="tablist">
              {images.map((angleItem, idx) => {
                const isActive = activeImageIndex === idx;
                return (
                  <button
                    key={angleItem.id || idx}
                    type="button"
                    className={`pdm-thumb-btn ${isActive ? "is-active" : ""}`}
                    onClick={() => setActiveImageIndex(idx)}
                    onMouseEnter={() => setActiveImageIndex(idx)}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={angleItem.label}
                    title={angleItem.label}
                  >
                    <span className="pdm-thumb-index">{idx + 1}</span>
                    <span className="pdm-thumb-chip">{angleItem.shortLabel}</span>
                    <div className="pdm-thumb-img-wrapper">
                      <img
                        src={angleItem.src}
                        alt={`Angle ${idx + 1}: ${angleItem.label}`}
                        style={angleItem.thumbStyle}
                        loading="lazy"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Product Information & Purchase Controls */}
        <div className="pdm-info-col">
          {/* Header Metadata */}
          <div className="pdm-header-meta">
            <span className="pdm-verified-store-tag">
              ★ 4.9 Verified Official Brand
            </span>
            <span className="pdm-category-label">
              {product.category || "Lifestyle"}
            </span>
          </div>

          {/* Title */}
          <h2 className="pdm-title">{product.name}</h2>

          {/* Rating & Social Proof */}
          <div className="pdm-rating-row">
            <span className="pdm-stars-pill">
              <Star size={14} fill="#b45309" color="#b45309" />
              <span>{product.rating || 4.8}</span>
            </span>
            <span className="pdm-reviews-count">
              ({product.reviews || product.reviewsCount || 420} verified reviews)
            </span>
          </div>

          {/* Price Box */}
          <div className="pdm-price-box">
            <div className="pdm-price-row">
              <span className="pdm-current-price">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {originalPrice > product.price && (
                <span className="pdm-original-price">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="pdm-savings-pill">
                  Save ₹{savings.toLocaleString("en-IN")} ({discountPercent}% OFF)
                </span>
              )}
            </div>
            <p className="pdm-tax-note">
              Inclusive of all taxes • 100% genuine product guarantee
            </p>
          </div>

          {/* Sizes Variant Selector */}
          {!/^(samsung|sony)$/i.test((product.brand || "").trim()) &&
            product.sizes &&
            product.sizes.length > 0 && (
            <div className="pdm-option-group">
              <div className="pdm-option-label">
                <b>Select Size:</b>
                <span style={{ color: brandAccent, cursor: "pointer" }}>
                  Size Chart
                </span>
              </div>
              <div className="pdm-size-pills">
                {product.sizes.map((s) => {
                  const isActive = selectedSize === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`pdm-size-pill ${isActive ? "is-active" : ""}`}
                      onClick={() => setSelectedSize(s)}
                      aria-pressed={isActive}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Buttons: Add to Cart, Buy Now, Wishlist */}
          <div className="pdm-actions-group">
            {/* Quantity Selector */}
            <div className="pdm-qty-wrap">
              <span className="pdm-qty-label">Quantity:</span>
              <div className="pdm-qty-picker">
                <button
                  type="button"
                  className="pdm-qty-step-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="pdm-qty-value">{quantity}</span>
                <button
                  type="button"
                  className="pdm-qty-step-btn"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <div className="pdm-buttons-row">
              <button
                type="button"
                className={`pdm-add-cart-btn ${isAdded ? "is-added" : ""}`}
                onClick={handleAdd}
              >
                {isAdded ? (
                  <>
                    <Check size={18} /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} /> Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                className="pdm-buy-now-btn"
                onClick={handleBuy}
              >
                <Zap size={18} fill="#ffffff" />
                <span>Buy Now</span>
              </button>

              <button
                type="button"
                className={`pdm-wishlist-toggle ${isWishlisted ? "is-active" : ""}`}
                onClick={() => onToggleWishlist(product)}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
              >
                <Heart
                  size={20}
                  fill={isWishlisted ? "#e11d48" : "none"}
                  color={isWishlisted ? "#e11d48" : "currentColor"}
                />
              </button>
            </div>
          </div>

          {/* Pincode Delivery Estimate Checker */}
          <div className="pdm-delivery-box">
            <label htmlFor="pdm-pincode">Check Delivery &amp; Services</label>
            <form onSubmit={handleCheckPincode} className="pdm-pincode-form">
              <input
                id="pdm-pincode"
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit Pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="pdm-pincode-input"
              />
              <button type="submit" className="pdm-pincode-btn">
                Check
              </button>
            </form>
            {pincodeMessage && (
              <p
                className="pdm-delivery-result"
                style={{
                  color: pincodeMessage.success ? "#16a34a" : "#dc2626",
                }}
              >
                {pincodeMessage.text}
              </p>
            )}
          </div>

          {/* Trust Guarantee Badges */}
          <div className="pdm-trust-list">
            <div className="pdm-trust-item">
              <ShieldCheck size={20} color="#059669" />
              <b>100% Original</b>
              <span>Direct brand warranty</span>
            </div>
            <div className="pdm-trust-item">
              <RotateCcw size={20} color="#0369a1" />
              <b>14-Day Returns</b>
              <span>Doorstep instant pickup</span>
            </div>
            <div className="pdm-trust-item">
              <Truck size={20} color="#ea580c" />
              <b>Free Delivery</b>
              <span>On all prepaid orders</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;
