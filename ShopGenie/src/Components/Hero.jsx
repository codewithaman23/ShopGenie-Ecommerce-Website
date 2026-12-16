import "./Hero.css";
import { ArrowRight, Star, Users, CheckCircle2 } from "lucide-react";

function Hero({ onExploreCategories, onShopNow }) {
  return (
    <section className="hero-reference" id="home">
      <div className="hero-container">
        {/* Left Column Content */}
        <div className="hero-left-content">
          <div className="hero-badge-pill">
            <span className="badge-dot"></span>
            <span className="badge-text">NEW IN STOCK | Weekend Special</span>
          </div>

          <h1 className="hero-headline">
            Everything you love, <span className="highlight-text">delivered fast.</span>
          </h1>

          <p className="hero-subtext">
            Discover handpicked styles, tech essentials, and trending luxury
            from world-class brands with lightning-fast delivery to your door.
          </p>

          <div className="hero-actions-row">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={onShopNow}
            >
              <span>Shop now</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="hero-btn-secondary"
              onClick={onExploreCategories}
            >
              <span>Explore categories</span>
            </button>
          </div>

          <div className="hero-perks-row">
            <div className="perk-item">
              <CheckCircle2 size={14} className="perk-icon" />
              <span>Free returns</span>
            </div>
            <span className="perk-sep">•</span>
            <div className="perk-item">
              <CheckCircle2 size={14} className="perk-icon" />
              <span>Easy pickup</span>
            </div>
            <span className="perk-sep">•</span>
            <div className="perk-item">
              <CheckCircle2 size={14} className="perk-icon" />
              <span>24/7 customer care</span>
            </div>
          </div>
        </div>

        {/* Right Column Visual (Curved Pastel Arch Container) */}
        <div className="hero-right-visual">
          <div className="hero-arch-card">
            {/* Top Floating Badge */}
            <div className="hero-float-badge top-badge">
              <div className="badge-star-icon">
                <Star size={12} fill="#eab308" color="#eab308" />
              </div>
              <div className="badge-details">
                <strong>Studio Wireless Bass</strong>
                <span>★ 4.9 (1.2k reviews)</span>
              </div>
            </div>

            {/* Central Graphic Composition */}
            <div className="hero-product-art">
              <div className="art-circle-accent"></div>
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"
                alt="Studio Wireless Bass Headphones"
                className="art-product-img"
              />
            </div>

            {/* Bottom Floating Dark Badge */}
            <div className="hero-float-badge bottom-badge">
              <Users size={16} className="badge-users-icon" />
              <div>
                <strong>Over 50k+</strong>
                <span>Happy Shoppers</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
