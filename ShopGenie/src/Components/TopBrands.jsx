import "./TopBrands.css";
import { trustedBrands } from "../data/homeData.js";

function TopBrands({ onSelectBrand }) {
  return (
    <section className="top-brands-section">
      <div className="top-brands-container">
        <h3 className="top-brands-title">Top brands you trust</h3>

        <div className="top-brands-grid">
          {trustedBrands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              className="brand-pill-card"
              onClick={() => onSelectBrand(brand.id || brand.name)}
            >
              <span>{brand.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TopBrands;
