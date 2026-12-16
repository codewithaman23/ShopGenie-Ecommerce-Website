import "./MarqueeTicker.css";

const tickerItems = [
  "Free delivery on orders above ₹999",
  "Same 1-day delivery available",
  "100% secure encrypted payments",
  "24/7 real human support",
  "30-day hassle-free returns",
  "Verified authentic designer brands",
];

function MarqueeTicker() {
  return (
    <div className="features-marquee-bar">
      <div className="features-marquee-track">
        {[...tickerItems, ...tickerItems].map((item, idx) => (
          <div className="marquee-item" key={idx}>
            <span className="marquee-star">✦</span>
            <span className="marquee-text">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MarqueeTicker;
