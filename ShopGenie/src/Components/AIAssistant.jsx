import { useState, useEffect, useRef, useCallback } from "react";
import "./AIAssistant.css";
import {
  SlidersHorizontal,
  Sparkles,
  Mic,
  Zap,
  ShieldCheck,
} from "lucide-react";

// Scene durations as specified: 5.2s, 6.2s, 4.8s
const SCENE_DURATIONS = [5200, 6200, 4800];

// 3 interactive step cards
const STEP_CARDS = [
  {
    id: 0,
    title: "Ask in plain words",
    desc: "“Deep bass, noise cancelling, under ₹10,000.” That is enough.",
    icon: SlidersHorizontal,
  },
  {
    id: 1,
    title: "Get matches you can trust",
    desc: "Every pick comes from our verified catalog, with live prices and deals.",
    icon: Sparkles,
  },
  {
    id: 2,
    title: "Talk instead of typing",
    desc: "Switch on Voice Mode and shop hands-free.",
    icon: Mic,
  },
];

// Scene 1: Typed prompt and animated chips
const SCENE1_TYPED_QUERY = "Best wireless headphones with deep bass & ANC";
const SCENE1_CHIPS = ["Deep bass", "Noise cancelling", "Wireless", "Best rated"];

// Scene 2: 2x2 verified catalog product matches
const SCENE2_PRODUCTS = [
  {
    id: "sony-studio-bass",
    name: "Sony Studio Wireless Bass Pro",
    brand: "Sony",
    badge: "Top pick",
    price: 4999,
    originalPrice: 7999,
    bgColor: "#ffd23f",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "sony-wh-1000xm5",
    name: "Sony WH-1000XM5 Noise-Cancelling",
    brand: "Sony",
    badge: "Best ANC",
    price: 26990,
    originalPrice: 34990,
    bgColor: "#ffd9d9",
    image:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "sony-pulse-3d",
    name: "Sony PULSE 3D Wireless Headset",
    brand: "Sony",
    badge: "3D Audio",
    price: 8490,
    originalPrice: 9990,
    bgColor: "#d8e6ff",
    image:
      "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "apple-airpods-max",
    name: "Apple AirPods Max Space Gray",
    brand: "Apple",
    badge: "Studio sound",
    price: 49900,
    originalPrice: 59900,
    bgColor: "#dcf5e3",
    image:
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80",
  },
];

// Scene 3: 19 animated equalizer bars with varied heights
const EQUALIZER_BARS = [
  24, 38, 16, 46, 32, 20, 52, 28, 44, 18, 50, 36, 22, 48, 30, 16, 42, 26, 36,
];

function AIAssistant({ onOpenAICopilot }) {
  // Check system prefers-reduced-motion in initial state
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });

  const [activeScene, setActiveScene] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return 1;
      }
    }
    return 0;
  });

  const [cycleKey, setCycleKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [typedChars, setTypedChars] = useState(0);

  const sectionRef = useRef(null);

  // Listen to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        setActiveScene(1);
      }
    };

    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  // IntersectionObserver: Pause auto-cycling when section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPaused(!entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-cycle through scenes in a loop with accurate scene durations
  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;

    const duration = SCENE_DURATIONS[activeScene];
    const timer = setTimeout(() => {
      setActiveScene((prev) => (prev + 1) % 3);
      setCycleKey((prev) => prev + 1);
      setTypedChars(0);
    }, duration);

    return () => clearTimeout(timer);
  }, [activeScene, cycleKey, isPaused, prefersReducedMotion]);

  // Scene 1: Typewriter effect (55ms per character)
  useEffect(() => {
    if (prefersReducedMotion || activeScene !== 0) return;

    let count = 0;
    const interval = setInterval(() => {
      count++;
      setTypedChars(count);
      if (count >= SCENE1_TYPED_QUERY.length) {
        clearInterval(interval);
      }
    }, 55);

    return () => {
      clearInterval(interval);
    };
  }, [activeScene, cycleKey, prefersReducedMotion]);

  // Jump to specific scene when a card is clicked or activated
  const handleSelectStep = useCallback((index) => {
    setActiveScene(index);
    setCycleKey((prev) => prev + 1);
    setTypedChars(0);
  }, []);

  // Launch AI Copilot modal overlay
  const handleTryNow = () => {
    if (onOpenAICopilot) {
      onOpenAICopilot();
    } else {
      const navAiBtn = document.querySelector(".ai-nav-pill");
      if (navAiBtn) navAiBtn.click();
    }
  };

  const currentTypedText = prefersReducedMotion
    ? SCENE1_TYPED_QUERY
    : activeScene === 0
    ? SCENE1_TYPED_QUERY.slice(0, typedChars)
    : SCENE1_TYPED_QUERY;

  return (
    <section
      ref={sectionRef}
      className="meet-ai-section"
      id="ai-shopping-section"
      aria-label="Meet AI Help Introduction"
    >
      <div className="meet-ai-container">
        {/* =========================================
            LEFT COLUMN (Headline, lead & step cards)
            ========================================= */}
        <div className="meet-ai-copy-col">
          <h2 className="meet-ai-headline">
            Meet AI Help, your shopping friend that listens.
          </h2>

          <p className="meet-ai-lead">
            Say what you need in your own words, or just your budget. AI Help
            checks our verified catalog and shows the best matches in seconds.
          </p>

          <div
            className="meet-ai-steps-list"
            role="tablist"
            aria-label="AI Help demonstration scenes"
          >
            {STEP_CARDS.map((step, idx) => {
              const IconComp = step.icon;
              const isActive = activeScene === idx;

              return (
                <div
                  key={step.id}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  className={`step-card ${isActive ? "step-card-active" : "step-card-inactive"}`}
                  onClick={() => handleSelectStep(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectStep(idx);
                    }
                  }}
                >
                  <div className="step-card-content">
                    <div className="step-icon-tile" aria-hidden="true">
                      <IconComp size={18} strokeWidth={2.2} />
                    </div>
                    <div className="step-text-block">
                      <h3 className="step-card-title">{step.title}</h3>
                      <p className="step-card-desc">{step.desc}</p>
                    </div>
                  </div>

                  {/* 3px orange progress bar filling 0% -> 100% over the scene duration */}
                  {isActive && !prefersReducedMotion && (
                    <div
                      key={`progress-${idx}-${cycleKey}`}
                      className={`step-progress-bar ${isPaused ? "paused" : ""}`}
                      style={{
                        animationDuration: `${SCENE_DURATIONS[idx]}ms`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="meet-ai-cta-btn"
            onClick={handleTryNow}
            aria-label="Try AI Help now - Open AI Shopping Assistant"
          >
            Try AI Help now
          </button>
        </div>

        {/* =========================================
            RIGHT COLUMN (Animated Demo on Peach Panel)
            ========================================= */}
        <div className="meet-ai-demo-col">
          <div className="meet-ai-peach-panel">
            {/* Soft blurred breathing orange radial ambient glow */}
            <div className="phone-ambient-glow" aria-hidden="true" />

            {/* Floating Badge 1 (Top Left): Matches found in 2 sec */}
            <div
              className="floating-badge floating-badge-top"
              aria-hidden="true"
            >
              <Zap size={14} className="badge-icon-zap" fill="#ffd23f" />
              <span>Matches found in 2 sec</span>
            </div>

            {/* Floating Badge 2 (Bottom Right): Verified catalog only */}
            <div
              className="floating-badge floating-badge-bottom"
              aria-hidden="true"
            >
              <ShieldCheck size={15} className="badge-icon-shield" />
              <span>Verified catalog only</span>
            </div>

            {/* Dark Navy Phone-Style Chat Card */}
            <div className="phone-demo-card">
              {/* Header: Rotating Orb + AI Help Title + Online Badge */}
              <div className="phone-header">
                <div className="phone-orb-wrapper" aria-hidden="true">
                  <div className="phone-conic-orb">
                    <Sparkles size={16} className="orb-counter-sparkle" />
                  </div>
                </div>
                <div className="phone-title-block">
                  <span className="phone-bot-title">AI Help</span>
                  <div className="phone-status-row">
                    <span className="phone-status-dot" />
                    <span className="phone-status-text">Online and ready</span>
                  </div>
                </div>
              </div>

              <div className="phone-divider" />

              {/* Scene Display Area (Auto-cycles through 3 scenes) */}
              <div className="phone-scenes-viewport">
                {/* ---------------- Scene 1: "Ask" ---------------- */}
                <div
                  className={`phone-scene scene-ask ${
                    activeScene === 0 ? "scene-active" : ""
                  }`}
                  aria-hidden={activeScene !== 0}
                >
                  <div className="phone-user-bubble">
                    <p>
                      {currentTypedText}
                      {activeScene === 0 &&
                        !prefersReducedMotion &&
                        typedChars < SCENE1_TYPED_QUERY.length && (
                          <span
                            className="typing-blinking-caret"
                            aria-hidden="true"
                          >
                            |
                          </span>
                        )}
                    </p>
                  </div>

                  <div className="scene-chips-container">
                    {SCENE1_CHIPS.map((chip, i) => (
                      <span
                        key={chip}
                        className="scene-filter-chip"
                        style={{
                          animationDelay: `${0.9 + i * 0.5}s`,
                        }}
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  <div className="scene-reading-status">
                    <div className="reading-bouncing-dots" aria-hidden="true">
                      <span className="bouncing-dot" />
                      <span className="bouncing-dot" />
                      <span className="bouncing-dot" />
                    </div>
                    <span className="reading-label">Reading your request</span>
                  </div>
                </div>

                {/* ---------------- Scene 2: "Match" ---------------- */}
                <div
                  className={`phone-scene scene-match ${
                    activeScene === 1 ? "scene-active" : ""
                  }`}
                  aria-hidden={activeScene !== 1}
                >
                  <div className="phone-user-bubble static-user-bubble">
                    <p>{SCENE1_TYPED_QUERY}</p>
                  </div>

                  <div className="match-response-card">
                    <div className="match-response-header">
                      <span>Top picks from our verified catalog:</span>
                    </div>

                    <div className="match-products-grid">
                      {SCENE2_PRODUCTS.map((prod, idx) => (
                        <div
                          key={prod.id}
                          className="match-product-card"
                          style={{
                            animationDelay: `${0.1 + idx * 0.25}s`,
                          }}
                        >
                          <div
                            className="match-image-stage"
                            style={{ backgroundColor: prod.bgColor }}
                          >
                            <span className="match-badge">{prod.badge}</span>
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="match-img"
                              loading="lazy"
                            />
                          </div>
                          <div className="match-meta-box">
                            <span className="match-brand-label">
                              {prod.brand}
                            </span>
                            <h4 className="match-product-title" title={prod.name}>
                              {prod.name}
                            </h4>
                            <div className="match-pricing-row">
                              <strong className="match-price-current">
                                ₹{prod.price.toLocaleString("en-IN")}
                              </strong>
                              <span className="match-price-original">
                                ₹{prod.originalPrice.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="match-cart-toast">
                      <span>✓ Added Studio Wireless Bass Pro to your cart</span>
                    </div>
                  </div>
                </div>

                {/* ---------------- Scene 3: "Voice" ---------------- */}
                <div
                  className={`phone-scene scene-voice ${
                    activeScene === 2 ? "scene-active" : ""
                  }`}
                  aria-hidden={activeScene !== 2}
                >
                  <div className="voice-scene-content">
                    {/* 19 Equalizer Bars animating with random heights and speeds */}
                    <div
                      className="voice-equalizer-bars"
                      aria-label="Voice audio waveform"
                    >
                      {EQUALIZER_BARS.map((barHeight, idx) => (
                        <span
                          key={idx}
                          className="equalizer-bar"
                          style={{
                            "--bar-height": `${barHeight}px`,
                            "--bar-duration": `${0.42 + (idx % 4) * 0.16}s`,
                            "--bar-delay": `${(idx * 0.05).toFixed(2)}s`,
                          }}
                        />
                      ))}
                    </div>

                    <p className="voice-quote-text">
                      &ldquo;Show me something cheaper with the same
                      bass.&rdquo;
                    </p>

                    <div className="voice-mic-circle-wrapper">
                      <div className="mic-ripple-ring ring-one" />
                      <div className="mic-ripple-ring ring-two" />
                      <button
                        type="button"
                        className="voice-mic-main-btn"
                        onClick={handleTryNow}
                        aria-label="Open voice mode"
                      >
                        <Mic size={26} color="#ffffff" strokeWidth={2.4} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone Footer Input Bar */}
              <div className="phone-footer-bar">
                <div className="phone-footer-pill">
                  <span>Ask for anything or enter budget...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AIAssistant;
