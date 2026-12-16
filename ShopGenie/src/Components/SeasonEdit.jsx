import "./SeasonEdit.css";

const seasonImages = [
  {
    title: "Modern Classics",
    category: "Outerwear",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Everyday Elegance",
    category: "Tops",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Urban Layers",
    category: "Denim",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Timeless Neutrals",
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80",
  },
];

const SeasonEdit = ({ onSelectCategory }) => {
  return (
    <section className="season-edit" id="season-edit">
      <div className="season-heading">
        <p className="season-label">CURATED FOR YOU</p>

        <h2>The Season Edit</h2>

        <p>
          Discover pieces that blend simplicity and sophistication — a curated
          selection for the modern wardrobe. Click any category to view
          famous designer collections.
        </p>
      </div>

      <div className="season-grid">
        {seasonImages.map((item) => (
          <article
            className="season-card"
            key={item.title}
            onClick={() => onSelectCategory && onSelectCategory(item.category)}
            tabIndex={0}
            role="button"
          >
            <img src={item.image} alt={item.title} />

            <div className="season-card-overlay">
              <h3>{item.title}</h3>
              <span>Explore Collection →</span>
            </div>
          </article>
        ))}
      </div>

      {/* Direct Callout to Famous Brands & Categories */}
      <div className="season-cta-bar">
        <button
          type="button"
          className="season-all-categories-btn"
          onClick={() => onSelectCategory && onSelectCategory("All Categories")}
        >
          <span>Explore All 8 Famous Brands & Categories</span>
          <span className="cta-arrow">→</span>
        </button>
      </div>
    </section>
  );
};

export default SeasonEdit;
