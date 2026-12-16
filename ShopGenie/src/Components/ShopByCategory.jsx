import { useState } from "react";
import "./ShopByCategory.css";
import {
  ArrowRight,
  Tv,
  Home,
  Smile,
  Dumbbell,
  Sparkles,
  Flame,
} from "lucide-react";

const subCategories = [
  "All categories",
  "Shoes",
  "Bags",
  "Clothing",
  "Outerwear",
  "Watches",
  "Perfumes",
];

// Interactive looks for the Bestseller Box
const bestsellerLooks = [
  {
    id: "runway",
    name: "Autumn Runway Edit",
    subtitle: "Curated Statement Outerwear & Layers",
    tagline: "Trending Haute Couture",
    boughtCount: "850+ bought this week",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",
    chips: [
      { name: "Structured Trench", price: "₹5,999" },
      { name: "Draped Wide Pant", price: "₹2,999" },
    ],
  },
  {
    id: "street",
    name: "Urban Street Luxe",
    subtitle: "Heavyweight Fleece & Leather Accents",
    tagline: "Global Streetwear Drop",
    boughtCount: "1.2k+ bought this week",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80",
    chips: [
      { name: "Leather Bomber", price: "₹4,499" },
      { name: "Retro Sneakers", price: "₹1,499" },
    ],
  },
  {
    id: "minimal",
    name: "Timeless Minimalist",
    subtitle: "Clean Neutral Lines & Pure Fabrics",
    tagline: "Modern Classic Wardrobe",
    boughtCount: "640+ bought this week",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
    chips: [
      { name: "Cashmere Knit", price: "₹3,499" },
      { name: "Leather Bag", price: "₹2,199" },
    ],
  },
];

function ShopByCategory({ onSelectCategory }) {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const currentLook = bestsellerLooks[activeLookIndex];

  return (
    <section className="shop-category-section" id="categories-section">
      <div className="shop-category-container">
        {/* Section Header */}
        <div className="category-section-header">
          <div className="category-header-titles">
            <span className="category-eyebrow">TOP CATEGORIES</span>
            <h2>Shop by category</h2>
            <p>Explore handcrafted collections designed for your lifestyle.</p>
          </div>

          <button
            type="button"
            className="category-view-all-link"
            onClick={() => onSelectCategory("All Categories")}
          >
            <span>All categories</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Bento Grid */}
        <div className="category-bento-grid">
          {/* Main Large Card: High-Impact Editorial Bestseller Showcase */}
          <article
            className="bento-main-card"
            onClick={() => onSelectCategory("Fashion")}
          >
            {/* Ambient Glows */}
            <div className="bento-glow-ambient glow-coral"></div>
            <div className="bento-glow-ambient glow-gold"></div>

            <div className="bento-main-content">
              {/* Top Badges */}
              <div className="bento-top-badges">
                <span className="bento-hot-pill">
                  <Flame size={12} className="flame-icon" />
                  {currentLook.boughtCount}
                </span>
                <span className="bento-tag">BESTSELLER</span>
              </div>

              {/* Title & Subtitle */}
              <h3>Fashion</h3>
              <p className="bento-sub-title">{currentLook.subtitle}</p>

              {/* Interactive Look Switcher Pills */}
              <div
                className="bento-look-switcher"
                onClick={(e) => e.stopPropagation()}
              >
                {bestsellerLooks.map((look, idx) => (
                  <button
                    key={look.id}
                    type="button"
                    className={`look-switch-tab ${
                      activeLookIndex === idx ? "active-look" : ""
                    }`}
                    onClick={() => setActiveLookIndex(idx)}
                  >
                    {look.name}
                  </button>
                ))}
              </div>

              {/* Shoppable Hotspot Chips */}
              <div className="bento-hotspot-chips">
                {currentLook.chips.map((chip, i) => (
                  <span key={i} className="hotspot-chip">
                    <Sparkles size={11} className="chip-sparkle" />
                    <strong>{chip.name}</strong> • {chip.price}
                  </span>
                ))}
              </div>

              {/* Explore CTA Button */}
              <button type="button" className="bento-btn">
                <span>Explore Fashion Collection</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right Visual: 3D Layered Lookbook Stage */}
            <div className="bento-stage-visual">
              {/* Orbital Aura Rings */}
              <div className="stage-aura-ring ring-outer"></div>
              <div className="stage-aura-ring ring-inner"></div>

              {/* Floating Verified Badge */}
              <div className="stage-floating-tag">
                <span className="tag-dot"></span>
                <span>{currentLook.tagline}</span>
              </div>

              {/* Main Model/Outfit Image */}
              <div className="stage-image-container">
                <img
                  src={currentLook.image}
                  alt={currentLook.name}
                  className="stage-main-img"
                  key={currentLook.id}
                />
              </div>
            </div>
          </article>

          {/* Right 2x2 Subgrid */}
          <div className="bento-subgrid">
            {/* Card 1: Electronics */}
            <article
              className="bento-subcard card-electronics"
              onClick={() => onSelectCategory("Electronics")}
            >
              <div className="bento-sub-info">
                <h4>Electronics</h4>
                <p>Audio, Gadgets, Cables</p>
                <span className="bento-count">300+ items</span>
              </div>
              <div className="bento-sub-icon-box box-blue">
                <Tv size={22} />
              </div>
            </article>

            {/* Card 2: Home & Living */}
            <article
              className="bento-subcard card-home"
              onClick={() => onSelectCategory("Home & Living")}
            >
              <div className="bento-sub-info">
                <h4>Home & Living</h4>
                <p>Decor, Lighting, Kitchen</p>
                <span className="bento-count">150+ items</span>
              </div>
              <div className="bento-sub-icon-box box-green">
                <Home size={22} />
              </div>
            </article>

            {/* Card 3: Beauty */}
            <article
              className="bento-subcard card-beauty"
              onClick={() => onSelectCategory("Beauty")}
            >
              <div className="bento-sub-info">
                <h4>Beauty</h4>
                <p>Skincare, Fragrance, Glow</p>
                <span className="bento-count">200+ items</span>
              </div>
              <div className="bento-sub-icon-box box-yellow">
                <Smile size={22} />
              </div>
            </article>

            {/* Card 4: Sports */}
            <article
              className="bento-subcard card-sports"
              onClick={() => onSelectCategory("Sports")}
            >
              <div className="bento-sub-info">
                <h4>Sports</h4>
                <p>Athletic Wear, Equipment</p>
                <span className="bento-count">120+ items</span>
              </div>
              <div className="bento-sub-icon-box box-purple">
                <Dumbbell size={22} />
              </div>
            </article>
          </div>
        </div>

        {/* Bottom Filter Pills */}
        <div className="category-bottom-pills">
          {subCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className="bottom-pill-btn"
              onClick={() =>
                onSelectCategory(cat === "All categories" ? "All Categories" : cat)
              }
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ShopByCategory;
