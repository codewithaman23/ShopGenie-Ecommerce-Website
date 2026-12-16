import { useState } from "react";
import "./NewsletterBanner.css";
import { ArrowRight, Check } from "lucide-react";

function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitted(true);
    setEmail("");
    setTimeout(() => {
      setIsSubmitted(false);
    }, 4000);
  };

  return (
    <section className="newsletter-banner-section">
      <div className="newsletter-banner-container">
        <div className="newsletter-banner-inner">
          <div className="newsletter-text-col">
            <h2>Get 10% off your first order</h2>
            <p>
              Sign up for exclusive drops, private flash sales, and weekly edits.
            </p>
          </div>

          <form className="newsletter-form-col" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="newsletter-submit-btn">
              {isSubmitted ? (
                <>
                  <Check size={16} /> Subscribed!
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default NewsletterBanner;

