import "./PromoBanner.css";
import { ArrowRight, Tag } from "lucide-react";

function PromoBanner({ onClaimOffer }) {
  return (
    <section className="promo-banner-section">
      <div className="promo-banner-container">
        <div className="promo-banner-inner">
          <div className="promo-banner-text">
            <span className="promo-eyebrow">
              <Tag size={13} /> FLASH DISCOUNT
            </span>
            <h2 className="promo-title">
              Flat <span className="promo-highlight">30% off</span> on
              <br />
              Autumn & Streetwear
            </h2>
            <button
              type="button"
              className="promo-btn"
              onClick={onClaimOffer}
            >
              <span>Claim this offer</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Abstract Geometric Graphic (Matching Screenshot) */}
          <div className="promo-banner-art">
            <div className="promo-circle-coral"></div>
            <div className="promo-squircle-yellow"></div>
            <div className="promo-circle-dark"></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
