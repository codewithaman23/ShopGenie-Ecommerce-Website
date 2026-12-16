import "./TrustBadges.css";
import { Truck, RotateCcw, ShieldCheck, Headphones } from "lucide-react";

const badges = [
  {
    icon: Truck,
    title: "Fast delivery",
    sub: "Within 24-48 hours",
    color: "#ea580c",
    bgColor: "#fee2e2",
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    sub: "30-day doorstep policy",
    color: "#2563eb",
    bgColor: "#dbeafe",
  },
  {
    icon: ShieldCheck,
    title: "Secure payment",
    sub: "100% encrypted & verified",
    color: "#059669",
    bgColor: "#dcfce7",
  },
  {
    icon: Headphones,
    title: "24/7 support",
    sub: "Real humans, instant help",
    color: "#d97706",
    bgColor: "#fef3c7",
  },
];

function TrustBadges() {
  return (
    <section className="trust-badges-section">
      <div className="trust-badges-container">
        {badges.map((b) => {
          const Icon = b.icon;
          return (
            <div className="trust-badge-card" key={b.title}>
              <div
                className="trust-badge-icon-box"
                style={{ backgroundColor: b.bgColor, color: b.color }}
              >
                <Icon size={20} />
              </div>
              <div className="trust-badge-text">
                <h4>{b.title}</h4>
                <p>{b.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default TrustBadges;
