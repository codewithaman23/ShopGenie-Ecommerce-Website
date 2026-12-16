import "./CustomerReviews.css";
import { customerTestimonials } from "../data/homeData.js";
import { ArrowRight, Star, CheckCircle } from "lucide-react";

function CustomerReviews() {
  return (
    <section className="customer-reviews-section" id="reviews-section">
      <div className="customer-reviews-container">
        {/* Header */}
        <div className="reviews-section-header">
          <div>
            <span className="reviews-eyebrow">REVIEWS</span>
            <h2>What our customers say</h2>
          </div>

          <button
            type="button"
            className="reviews-read-all-link"
            onClick={() =>
              alert("Over 10,000+ 5-star reviews on Trustpilot & Google Reviews!")
            }
          >
            <span>Read all reviews</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* 3 Review Cards Grid */}
        <div className="reviews-grid">
          {customerTestimonials.map((t) => (
            <article className="review-card-item" key={t.id}>
              {/* Star Rating */}
              <div className="review-stars-row">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>

              {/* Review Comment */}
              <p className="review-comment-text">“{t.comment}”</p>

              {/* Customer Avatar & Role */}
              <div className="review-author-row">
                <div
                  className="review-author-avatar"
                  style={{ backgroundColor: t.avatarColor }}
                >
                  {t.initials}
                </div>
                <div className="review-author-info">
                  <h4>{t.name}</h4>
                  <span>
                    <CheckCircle size={11} className="verified-check" />{" "}
                    {t.role}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CustomerReviews;
