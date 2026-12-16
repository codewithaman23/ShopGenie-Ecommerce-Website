import "./Footer.css";
import { ShoppingBag } from "lucide-react";

function Footer({ onNavigate }) {
  const handleNav = (page, anchor) => {
    if (onNavigate) {
      onNavigate(page);
    }
    if (anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <footer className="reference-footer">
      <div className="reference-footer-container">
        {/* Brand & Tagline */}
        <div className="footer-brand-col">
          <div className="footer-logo">
            <span className="footer-logo-icon">
              <ShoppingBag size={20} />
            </span>
            <span>ShopGenie.</span>
          </div>

          <p className="footer-brand-desc">
            Discover your style. Handpicked quality, trending luxury, and
            lightning-fast delivery to your door.
          </p>

          <div className="footer-brand-badge">
            <span>✦ Verified Authentic Store</span>
          </div>
        </div>

        {/* Links Column 1: Shop */}
        <div className="footer-col">
          <h4>Shop</h4>
          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              handleNav("category");
            }}
          >
            All Categories
          </a>
          <a
            href="#deals"
            onClick={(e) => {
              e.preventDefault();
              handleNav("home", "deals-section");
            }}
          >
            Deals of the Day
          </a>
          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              handleNav("category", "famous-brands");
            }}
          >
            Famous Brands
          </a>
          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              handleNav("category", "category-products");
            }}
          >
            New Arrivals
          </a>
        </div>

        {/* Links Column 2: Customer Service */}
        <div className="footer-col">
          <h4>Customer Service</h4>
          <a href="#help" onClick={(e) => e.preventDefault()}>
            Order Tracking
          </a>
          <a href="#help" onClick={(e) => e.preventDefault()}>
            Returns & Exchanges
          </a>
          <a href="#help" onClick={(e) => e.preventDefault()}>
            Shipping & Delivery
          </a>
          <a href="#help" onClick={(e) => e.preventDefault()}>
            Help Center & FAQs
          </a>
        </div>

        {/* Links Column 3: Company */}
        <div className="footer-col">
          <h4>Company</h4>
          <a href="#about" onClick={(e) => e.preventDefault()}>
            About ShopGenie
          </a>
          <a href="#careers" onClick={(e) => e.preventDefault()}>
            Careers
          </a>
          <a href="#press" onClick={(e) => e.preventDefault()}>
            Press & Media
          </a>
          <a href="#privacy" onClick={(e) => e.preventDefault()}>
            Privacy Policy
          </a>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom-bar">
        <div className="footer-bottom-container">
          <p>© {new Date().getFullYear()} ShopGenie. All rights reserved.</p>
          <div className="footer-bottom-perks">
            <span>100% Secure Checkout</span>
            <span>•</span>
            <span>256-Bit SSL Encryption</span>
            <span>•</span>
            <span>Fast Express Dispatch</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
