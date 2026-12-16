import "./EditorialBanners.css";
import { ArrowRight } from "lucide-react";

function EditorialBanners({ onExploreSeason, onExploreWork }) {
  return (
    <section className="editorial-banners-section">
      <div className="editorial-banners-container">
        {/* Left Card (Pastel Yellow) */}
        <div className="editorial-card card-summer" onClick={onExploreSeason}>
          <div className="editorial-card-content">
            <span className="editorial-tag tag-summer">SEASON SPECIAL</span>
            <h3>Summer Edit: fresh styles for the season</h3>
            <button type="button" className="editorial-btn btn-dark">
              <span>Explore</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="editorial-art-circle art-yellow"></div>
        </div>

        {/* Right Card (Dark Slate Navy) */}
        <div className="editorial-card card-work" onClick={onExploreWork}>
          <div className="editorial-card-content">
            <span className="editorial-tag tag-work">STYLE EDITORIAL</span>
            <h3>Work-from-home essentials: comfort meets chic</h3>
            <button type="button" className="editorial-btn btn-light">
              <span>Explore</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="editorial-art-circle art-navy"></div>
        </div>
      </div>
    </section>
  );
}

export default EditorialBanners;
