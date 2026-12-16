import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ShoppingBag, Sparkles, Zap, ShieldCheck, Truck } from "lucide-react";
import "./WelcomeIntro.css";

const BRAND_LETTERS = "Shop Genie.".split("");

export default function WelcomeIntro({ onFinish }) {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const ringRef = useRef(null);
  const welcomeRef = useRef(null);
  const charsRef = useRef([]);
  const taglineRef = useRef(null);
  const pillsRef = useRef([]);
  const barRef = useRef(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Continuous ambient floating for feature pills
      pillsRef.current.forEach((el, idx) => {
        if (!el) return;
        gsap.to(el, {
          y: idx % 2 === 0 ? -12 : 12,
          duration: 1.8 + idx * 0.25,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // Continuous pulse ring around logo
      gsap.to(ringRef.current, {
        scale: 1.35,
        opacity: 0,
        duration: 1.4,
        repeat: -1,
        ease: "power2.out",
      });

      const counter = { val: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          onFinish?.();
        },
      });

      tl.fromTo(
        logoRef.current,
        { scale: 0.2, opacity: 0, rotation: -35 },
        { scale: 1, opacity: 1, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.55)" }
      )
        .fromTo(
          welcomeRef.current,
          { y: 20, opacity: 0, letterSpacing: "0.35em" },
          { y: 0, opacity: 1, letterSpacing: "0.18em", duration: 0.5, ease: "power3.out" },
          "-=0.3"
        )
        .fromTo(
          charsRef.current,
          { y: 40, opacity: 0, rotateX: -75 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.5,
            stagger: 0.04,
            ease: "back.out(1.8)",
          },
          "-=0.25"
        )
        .fromTo(
          taglineRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          "-=0.2"
        )
        .fromTo(
          pillsRef.current,
          { scale: 0.7, opacity: 0, y: 20 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "back.out(1.5)",
          },
          "-=0.25"
        )
        .fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.1, ease: "power2.inOut" },
          "-=0.2"
        )
        .to(
          counter,
          {
            val: 100,
            duration: 1.1,
            ease: "power2.inOut",
            onUpdate: () => setPercent(Math.round(counter.val)),
          },
          "<"
        )
        .to(containerRef.current, {
          yPercent: -100,
          opacity: 0,
          duration: 0.7,
          ease: "power4.inOut",
          delay: 0.15,
        });
    }, containerRef);

    return () => ctx.revert();
  }, [onFinish]);

  return (
    <div
      className="welcome-intro-overlay"
      ref={containerRef}
      role="dialog"
      aria-label="Welcome to Shop Genie"
    >
      <div className="welcome-grid-bg" />
      <div className="welcome-intro-glow glow-orange" />
      <div className="welcome-intro-glow glow-gold" />

      <button type="button" className="welcome-skip-btn" onClick={() => onFinish?.()}>
        Skip Intro &rarr;
      </button>

      {/* Floating Feature Badges */}
      <div
        className="welcome-float-pill pill-tl"
        ref={(el) => (pillsRef.current[0] = el)}
      >
        <Sparkles size={14} color="#ffd23f" />
        <span>AI Shopping Copilot</span>
      </div>
      <div
        className="welcome-float-pill pill-tr"
        ref={(el) => (pillsRef.current[1] = el)}
      >
        <Zap size={14} color="#ff5a14" />
        <span>Flash Deals Live</span>
      </div>
      <div
        className="welcome-float-pill pill-bl"
        ref={(el) => (pillsRef.current[2] = el)}
      >
        <Truck size={14} color="#38bdf8" />
        <span>Express Delivery</span>
      </div>
      <div
        className="welcome-float-pill pill-br"
        ref={(el) => (pillsRef.current[3] = el)}
      >
        <ShieldCheck size={14} color="#22c55e" />
        <span>100% Verified Brands</span>
      </div>

      <div className="welcome-intro-center">
        <div className="welcome-logo-wrap">
          <div className="welcome-logo-ring" ref={ringRef} />
          <div className="welcome-logo-badge" ref={logoRef}>
            <ShoppingBag size={36} strokeWidth={2.2} />
            <span className="welcome-sparkle">
              <Sparkles size={16} />
            </span>
          </div>
        </div>

        <p className="welcome-eyebrow" ref={welcomeRef}>
          Welcome to
        </p>

        <h1 className="welcome-brand-title" aria-label="Shop Genie.">
          {BRAND_LETTERS.map((char, idx) => (
            <span
              key={idx}
              ref={(el) => (charsRef.current[idx] = el)}
              className={`welcome-char ${idx >= 5 ? "is-accent" : ""}`}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h1>

        <p className="welcome-tagline" ref={taglineRef}>
          Smart AI recommendations • Top global brands • Instant checkout
        </p>

        <div className="welcome-progress-wrap">
          <div className="welcome-progress-track">
            <div className="welcome-progress-fill" ref={barRef} />
          </div>
          <span className="welcome-percent">{percent}%</span>
        </div>
      </div>
    </div>
  );
}
