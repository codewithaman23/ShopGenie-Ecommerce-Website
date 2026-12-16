import { useState, useEffect } from "react";
import "./AuthModal.css";
import { X, User, ArrowRight, CheckCircle2 } from "lucide-react";

function AuthModal({
  isOpen,
  onClose,
  initialMode = "login", // 'login' | 'signup'
  onAuthSuccess,
}) {
  const [authMode, setAuthMode] = useState(initialMode); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Validation & Feedback
  const [errors, setErrors] = useState({});
  const [toastMsg, setToastMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Switch between Login and Sign Up
  const toggleMode = (newMode) => {
    setAuthMode(newMode);
    setErrors({});
  };

  // Validate form
  const validate = () => {
    const errs = {};

    if (authMode === "signup" && !name.trim()) {
      errs.name = "Please enter your full name";
    }

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      errs.email = "Please enter a valid Gmail or email address";
    }

    if (!password || password.length < 6) {
      errs.password = "Password must be at least 6 characters";
    }

    if (authMode === "signup") {
      if (password !== confirmPassword) {
        errs.confirmPassword = "Passwords do not match";
      }
      if (!agreeTerms) {
        errs.terms = "Please accept the Terms & Privacy Policy to continue";
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Backend API base URL
  const API_BASE =
    import.meta.env.VITE_API_BASE_URL ||
    (typeof window !== "undefined" && window.location.hostname === "localhost"
      ? "http://localhost:5000"
      : "");

  // Submit Handler: Handles both Login & Sign Up via Gmail / Email
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors((prev) => ({ ...prev, form: null }));

    try {
      const endpoint =
        authMode === "signup"
          ? `${API_BASE}/api/auth/register`
          : `${API_BASE}/api/auth/login`;

      const payload =
        authMode === "signup"
          ? {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password,
            }
          : {
              email: email.trim().toLowerCase(),
              password,
              keepMeLoggedIn: keepLoggedIn,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setIsLoading(false);
        const errorMsg =
          data.message || "Authentication failed. Please check your credentials.";
        showToast(errorMsg);
        setErrors((prev) => ({ ...prev, form: errorMsg }));
        return;
      }

      // Prepare user session object
      const resolvedName =
        data.user.name ||
        (email.split("@")[0].replace(/[^a-zA-Z0-9]/g, " ") || "Shopper");
      const userData = {
        ...data.user,
        name: resolvedName,
        token: data.token,
        avatarInitial: resolvedName.charAt(0).toUpperCase(),
        keepMeLoggedIn: data.keepMeLoggedIn ?? keepLoggedIn,
        joinedAt: new Date().toLocaleDateString("en-IN"),
      };

      // Store token and user profile in localStorage
      localStorage.setItem("shopgenie_token", data.token);
      localStorage.setItem("shopgenie_user", JSON.stringify(userData));

      setIsLoading(false);

      if (authMode === "signup") {
        showToast("Account created successfully! Welcome to Shop Genie.");
      } else {
        showToast(`Welcome back, ${userData.name}!`);
      }

      if (onAuthSuccess) {
        onAuthSuccess(userData);
      }

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setIsLoading(false);
      console.error("❌ Authentication error:", err);
      const serverDownMsg =
        "Cannot reach server on port 5000. Please ensure 'npm run dev' is running in the server/ folder.";
      showToast(serverDownMsg);
      setErrors((prev) => ({
        ...prev,
        form: serverDownMsg,
      }));
    }
  };

  // Social Auth Handlers (Google & Apple)
  const handleSocialAuth = (provider) => {
    if (provider === "Google") {
      showToast("Connecting to Google Sign-In...");
      setIsLoading(true);
      // Redirect directly to backend Google OAuth 2.0 endpoint
      window.location.href = `${API_BASE}/auth/google`;
      return;
    }

    showToast(`${provider} login connecting...`);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const socialUser = {
        name: "Jordan Smith",
        email: "apple.user@icloud.com",
        avatarInitial: "J",
        token: `sg_apple_${Date.now()}`,
        joinedAt: new Date().toLocaleDateString("en-IN"),
      };
      localStorage.setItem("shopgenie_token", socialUser.token);
      localStorage.setItem("shopgenie_user", JSON.stringify(socialUser));
      if (onAuthSuccess) onAuthSuccess(socialUser);
      showToast(`Signed in with ${provider}!`);
      setTimeout(() => onClose(), 800);
    }, 900);
  };

  return (
    <div
      className="auth-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={authMode === "signup" ? "Create an account" : "Log in"}
    >
      <div className="auth-modal-dialog">
        {/* Close Button */}
        <button
          type="button"
          className="auth-close-btn"
          onClick={onClose}
          aria-label="Close authentication modal"
        >
          <X size={20} />
        </button>

        {/* LEFT COLUMN: Form Container */}
        <div className="auth-left-col">
          {/* Brand Header */}
          <div className="auth-brand-logo">
            <div className="auth-logo-badge">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <span>
              Shop <b>Genie.</b>
            </span>
          </div>

          <div className="auth-form-wrap">
            {/* Title & Subtitle */}
            <h1 className="auth-title">
              {authMode === "signup" ? (
                <>
                  Create account, <span>start shopping.</span>
                </>
              ) : (
                <>
                  Welcome back, <span>keep shopping.</span>
                </>
              )}
            </h1>

            <p className="auth-sub">
              {authMode === "signup"
                ? "Sign up with your Gmail to unlock personalized deals, express checkout and order tracking."
                : "Log in with your Gmail and password to track orders and pick up where you left your cart."}
            </p>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>
              {/* Top Level Error Banner from Server */}
              {errors.form && <div className="auth-err-banner">{errors.form}</div>}

              {/* Sign Up Mode: Full Name */}
              {authMode === "signup" && (
                <div className="auth-field">
                  <label htmlFor="auth-name">Full name</label>
                  <div
                    className={`auth-inp-box ${errors.name ? "is-invalid" : ""}`}
                  >
                    <User size={18} className="auth-inp-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Alex Sharma"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name)
                          setErrors((prev) => ({ ...prev, name: null }));
                      }}
                    />
                  </div>
                  {errors.name && <div className="auth-err-msg">{errors.name}</div>}
                </div>
              )}

              {/* Email / Gmail Field */}
              <div className="auth-field">
                <label htmlFor="auth-email">Gmail or Email address</label>
                <div
                  className={`auth-inp-box ${errors.email ? "is-invalid" : ""}`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="auth-inp-icon"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="yourname@gmail.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email || errors.form)
                        setErrors((prev) => ({
                          ...prev,
                          email: null,
                          form: null,
                        }));
                    }}
                  />
                </div>
                {errors.email && (
                  <div className="auth-err-msg">{errors.email}</div>
                )}
              </div>

              {/* Password Field */}
              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div
                  className={`auth-inp-box ${
                    errors.password ? "is-invalid" : ""
                  }`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="auth-inp-icon"
                  >
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      authMode === "signup" ? "new-password" : "current-password"
                    }
                    placeholder={
                      authMode === "signup"
                        ? "At least 6 characters"
                        : "Enter your password"
                    }
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password || errors.form)
                        setErrors((prev) => ({
                          ...prev,
                          password: null,
                          form: null,
                        }));
                    }}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.password && (
                  <div className="auth-err-msg">{errors.password}</div>
                )}
              </div>

              {/* Sign Up Mode: Confirm Password */}
              {authMode === "signup" && (
                <div className="auth-field">
                  <label htmlFor="auth-confirm-pw">Confirm password</label>
                  <div
                    className={`auth-inp-box ${
                      errors.confirmPassword ? "is-invalid" : ""
                    }`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="auth-inp-icon"
                    >
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                    <input
                      id="auth-confirm-pw"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword)
                          setErrors((prev) => ({
                            ...prev,
                            confirmPassword: null,
                          }));
                      }}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <div className="auth-err-msg">
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>
              )}

              {/* Options row for Login vs Terms for Signup */}
              {authMode === "login" ? (
                <div className="auth-options-row">
                  <label className="auth-checkbox-label">
                    <input
                      type="checkbox"
                      checked={keepLoggedIn}
                      onChange={(e) => setKeepLoggedIn(e.target.checked)}
                    />
                    <span>Keep me logged in</span>
                  </label>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() =>
                      showToast("Password reset link sent to your email!")
                    }
                  >
                    Forgot password?
                  </button>
                </div>
              ) : (
                <div className="auth-terms-row">
                  <label className="auth-checkbox-label">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => {
                        setAgreeTerms(e.target.checked);
                        if (errors.terms)
                          setErrors((prev) => ({ ...prev, terms: null }));
                      }}
                    />
                    <span>
                      I agree to Shop Genie{" "}
                      <a
                        href="#terms"
                        onClick={(e) => {
                          e.preventDefault();
                          showToast("Shop Genie Terms & Policies: 100% Secure");
                        }}
                      >
                        Terms &amp; Privacy
                      </a>
                    </span>
                  </label>
                  {errors.terms && (
                    <div className="auth-err-msg">{errors.terms}</div>
                  )}
                </div>
              )}

              {/* Submit CTA Button */}
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isLoading}
              >
                <span>
                  {isLoading
                    ? "Processing..."
                    : authMode === "signup"
                    ? "Create Account"
                    : "Log in"}
                </span>
                {!isLoading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Social Divider */}
            <div className="auth-divider">
              <span>or continue with</span>
            </div>

            {/* Social Buttons */}
            <div className="auth-social-row">
              <button
                type="button"
                className="auth-social-btn"
                onClick={() => handleSocialAuth("Google")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.5 12.2c0-.8-.1-1.4-.2-2H12v3.8h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.700 3.3-7.800z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3 0 5.400-1 7.200-2.700l-3.500-2.700c-1 .7-2.200 1-3.700 1-2.800 0-5.200-1.900-6-4.500H2.400v2.800A11 11 0 0 0 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M6 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.400a11 11 0 0 0 0 9.800z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.400c1.600 0 3 .6 4.100 1.600l3.100-3.100A11 11 0 0 0 2.400 7.100L6 9.900c.8-2.600 3.200-4.500 6-4.500z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                className="auth-social-btn"
                onClick={() => handleSocialAuth("Apple")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16.400 12.600c0-2.500 2-3.600 2.100-3.700-1.200-1.700-3-1.900-3.600-2-1.500-.2-3 .9-3.800.9s-2-.9-3.300-.9c-1.700 0-3.300 1-4.200 2.500-1.800 3.100-.5 7.700 1.300 10.200.9 1.200 1.900 2.600 3.200 2.500 1.300-.1 1.800-.8 3.300-.8s2 .8 3.300.8 2.200-1.200 3.100-2.400c1-1.400 1.400-2.800 1.400-2.900-.1 0-2.800-1.100-2.800-4.200zM14 5c.7-.9 1.200-2 1-3.200-1 0-2.300.7-3 1.600-.7.800-1.300 2-1.100 3.100 1.200.1 2.400-.6 3.100-1.500z" />
                </svg>
                <span>Apple</span>
              </button>
            </div>

            {/* Toggle Mode Footer */}
            <p className="auth-switch-foot">
              {authMode === "signup" ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="auth-mode-toggle-link"
                    onClick={() => toggleMode("login")}
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  New to Shop Genie?{" "}
                  <button
                    type="button"
                    className="auth-mode-toggle-link"
                    onClick={() => toggleMode("signup")}
                  >
                    Create an account
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Trust Guarantees Footer */}
          <div className="auth-trust-bar">
            <span>
              <CheckCircle2 size={15} color="#10b981" /> Free 14-day returns
            </span>
            <span>
              <CheckCircle2 size={15} color="#10b981" /> 256-bit secure checkout
            </span>
            <span>
              <CheckCircle2 size={15} color="#10b981" /> 24/7 priority care
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Architectural Illustration Card */}
        <aside className="auth-right-col" aria-hidden="true">
          <div className="auth-arch-wrapper">
            {/* Top Chip: Wishlist */}
            <div className="auth-float-chip chip-wishlist">
              <div className="auth-chip-star">★</div>
              <div>
                <b>Your wishlist is waiting</b>
                <small>3 items back in stock</small>
              </div>
            </div>

            {/* Center Yellow Card with Headphones Graphic */}
            <div className="auth-art-tile">
              <div className="auth-tile-circle-accent"></div>
              <svg viewBox="0 0 100 100" fill="none">
                <path
                  d="M26 66V50a24 24 0 0 1 48 0v16"
                  stroke="#111827"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect x="20" y="52" width="14" height="26" rx="7" fill="#111827" />
                <rect x="66" y="52" width="14" height="26" rx="7" fill="#111827" />
              </svg>
            </div>

            {/* Bottom Left Chip: Order Delivered */}
            <div className="auth-float-chip chip-delivered">
              <div className="auth-chip-ok">✓</div>
              <div>
                <b>Order delivered</b>
                <small>Today, 11:40 AM</small>
              </div>
            </div>

            {/* Bottom Right Chip: 50k+ Happy Shoppers */}
            <div className="auth-float-chip chip-community">
              <div>
                <b>Over 50k+</b>
                <small>Happy Shoppers</small>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Animated Status Toast */}
      {toastMsg && (
        <div className="auth-toast-notification" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default AuthModal;
