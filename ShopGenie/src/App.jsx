import { useState, useEffect, lazy, Suspense } from "react";
import LocomotiveScroll from "locomotive-scroll";
import AnnouncementBar from "./Components/AnnouncementBar.jsx";
import Navbar from "./Components/Navbar.jsx";
import Footer from "./Components/Footer.jsx";
import WelcomeIntro from "./Components/WelcomeIntro.jsx";
import NewHomePage from "./Components/NewHomePage.jsx";
import CartDrawer from "./Components/CartDrawer.jsx";
import ErrorBoundary from "./Components/ErrorBoundary.jsx";
import { Sparkles } from "lucide-react";
import "./App.css";

// Code-split heavy pages & modals so initial homepage load is fast
const CategoryPage = lazy(() => import("./Components/CategoryPage.jsx"));
const BrandStorePage = lazy(() => import("./Components/BrandStorePage.jsx"));
const SearchResultsPage = lazy(() => import("./Components/SearchResultsPage.jsx"));
const DealsPage = lazy(() => import("./Components/DealsPage.jsx"));
const ProductDetailModal = lazy(() => import("./Components/ProductDetailModal.jsx"));
const AuthModal = lazy(() => import("./Components/AuthModal.jsx"));
const AICopilotModal = lazy(() => import("./Components/AICopilotModal.jsx"));
const CheckoutModal = lazy(() => import("./Components/CheckoutModal.jsx"));

function App() {
  const [showWelcome, setShowWelcome] = useState(
    () => localStorage.getItem("shopgenie_welcome_seen") !== "true"
  );

  // Initialize Locomotive Scroll for smooth scrolling across the app
  useEffect(() => {
    const locomotiveScroll = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.09,
        smoothWheel: true,
      },
    });
    return () => {
      locomotiveScroll.destroy();
    };
  }, []);
  const [currentPage, setCurrentPage] = useState(() =>
    window.location.pathname === "/search" ? "search" : "home"
  ); // 'home' | 'category' | 'brand-store' | 'search'
  const [searchQuery, setSearchQuery] = useState(
    () => new URLSearchParams(window.location.search).get("q") || ""
  );
  const [initialCategory, setInitialCategory] = useState("All Categories");
  const [initialBrand, setInitialBrand] = useState("all");
  const [selectedBrandStore, setSelectedBrandStore] = useState("nike");
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState("login");
  const [isAICopilotOpen, setIsAICopilotOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [pendingCheckoutAfterLogin, setPendingCheckoutAfterLogin] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem("shopgenie_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // Ensure logged-in user's name & email are populated from JWT /api/auth/me
  useEffect(() => {
    const token = localStorage.getItem("shopgenie_token");
    if (!currentUser || !token) return;
    if (currentUser?.email && currentUser?.name) return;

    let cancelled = false;
    fetch("/api/auth/me", {
      credentials: "include",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !data.user) return;
        const hydrated = {
          ...(currentUser || {}),
          ...data.user,
          avatarInitial: (data.user.name || "S").charAt(0).toUpperCase(),
        };
        localStorage.setItem("shopgenie_user", JSON.stringify(hydrated));
        setCurrentUser(hydrated);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  // Sync cart & wishlist with MongoDB when user is logged in
  useEffect(() => {
    const token = localStorage.getItem("shopgenie_token");
    if (!currentUser || !token) return;

    fetch("/api/user/state", {
      credentials: "include",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.success) return;
        if (Array.isArray(data.cart) && data.cart.length > 0) setCart(data.cart);
        if (Array.isArray(data.wishlist) && data.wishlist.length > 0) setWishlist(data.wishlist);
      })
      .catch(() => {});
  }, [currentUser]);

  useEffect(() => {
    const token = localStorage.getItem("shopgenie_token");
    if (!currentUser || !token) return;

    const timer = setTimeout(() => {
      fetch("/api/user/state", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ cart, wishlist }),
      }).catch(() => {});
    }, 400);

    return () => clearTimeout(timer);
  }, [cart, wishlist, currentUser]);

  // Handle Google OAuth redirect callback tokens in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userId = params.get("userId");
    const name = params.get("name");
    const emailParam = params.get("email");

    if (token) {
      const resolvedName = name ? decodeURIComponent(name) : "Shopper";
      const user = {
        _id: userId,
        name: resolvedName,
        email: emailParam ? decodeURIComponent(emailParam) : "",
        token: token,
        avatarInitial: resolvedName.charAt(0).toUpperCase(),
        authProvider: "google",
        joinedAt: new Date().toLocaleDateString("en-IN"),
      };
      localStorage.setItem("shopgenie_token", token);
      localStorage.setItem("shopgenie_user", JSON.stringify(user));
      setCurrentUser(user);

      // Clean the token query parameters from browser URL bar cleanly
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  // Sync page state with browser URL hash
  useEffect(() => {
    const handleHashSync = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.startsWith("#brand-store/")) {
        const brand = hash.replace("#brand-store/", "");
        setSelectedBrandStore(brand || "nike");
        setCurrentPage("brand-store");
      } else if (hash.includes("categories")) {
        setCurrentPage("category");
      } else if (hash === "#deals") {
        setCurrentPage("deals");
      } else if (hash === "#home" || hash === "") {
        setCurrentPage("home");
      }
    };

    handleHashSync();
    window.addEventListener("hashchange", handleHashSync);
    return () => window.removeEventListener("hashchange", handleHashSync);
  }, []);

  // Central page navigation
  const handleNavigate = (
    page,
    category = "All Categories",
    brand = "all",
    storeBrand = "nike"
  ) => {
    setCurrentPage(page);
    setInitialCategory(category || "All Categories");
    setInitialBrand(brand || "all");
    if (storeBrand) {
      setSelectedBrandStore(storeBrand);
    }

    if (page === "category") {
      window.location.hash = "categories";
    } else if (page === "deals") {
      window.location.hash = "deals";
    } else if (page === "brand-store") {
      window.location.hash = `brand-store/${storeBrand || selectedBrandStore || "nike"}`;
    } else {
      window.location.hash = "home";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Authentication Guard: only logged-in users can access checkout (cart is preserved)
  const handleOpenCheckout = () => {
    const token = localStorage.getItem("shopgenie_token");
    if (!currentUser || !token) {
      setPendingCheckoutAfterLogin(true);
      setCartOpen(false);
      setAuthInitialMode("login");
      setIsAuthOpen(true);
      return;
    }
    setCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Add product to cart
  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existingProduct = prevCart.find((item) => item.id === product.id);

      if (existingProduct) {
        return prevCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: (item.quantity || 1) + 1,
              }
            : item
        );
      }

      return [...prevCart, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  };

  // Add or remove product from wishlist
  const handleToggleWishlist = (product) => {
    setWishlist((prevWishlist) =>
      prevWishlist.some((item) => item.id === product.id)
        ? prevWishlist.filter((item) => item.id !== product.id)
        : [...prevWishlist, product]
    );
  };

  return (
    <ErrorBoundary>
      <Suspense fallback={null}>
        <div className="app-container">
      {showWelcome && (
        <WelcomeIntro
          onFinish={() => {
            localStorage.setItem("shopgenie_welcome_seen", "true");
            setShowWelcome(false);
          }}
        />
      )}
      {/* Top Announcement Bar */}
      <AnnouncementBar
        onExploreDeals={() => {
          if (currentPage !== "home") {
            handleNavigate("home");
            setTimeout(() => {
              document
                .getElementById("deals-section")
                ?.scrollIntoView({ behavior: "smooth" });
            }, 100);
          } else {
            document
              .getElementById("deals-section")
              ?.scrollIntoView({ behavior: "smooth" });
          }
        }}
      />

      {/* Universal Sticky Navbar */}
      <Navbar
        cartCount={cart.reduce(
          (total, item) => total + (item.quantity || 1),
          0
        )}
        wishlistCount={wishlist.length}
        onCartOpen={() => setCartOpen(true)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onSearch={(q) => {
          const clean = (q || "").trim();
          setSearchQuery(clean);
          setCurrentPage("search");
          window.history.pushState({}, "", `/search?q=${encodeURIComponent(clean)}`);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onAuthOpen={(mode = "login") => {
          setAuthInitialMode(mode);
          setIsAuthOpen(true);
        }}
        currentUser={currentUser}
        onLogout={() => {
          localStorage.removeItem("shopgenie_user");
          localStorage.removeItem("shopgenie_token");
          setPendingCheckoutAfterLogin(false);
          setIsCheckoutOpen(false);
          setCurrentUser(null);
          fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
          }).catch(() => {});
        }}
        onOpenAICopilot={() => setIsAICopilotOpen(true)}
      />

      {/* Conditional Page Content */}
      <main className="main-content">
        {currentPage === "home" ? (
          <NewHomePage
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
            onSelectProduct={setSelectedProduct}
            onOpenAICopilot={() => setIsAICopilotOpen(true)}
            onNavigate={handleNavigate}
          />
        ) : currentPage === "search" ? (
          <SearchResultsPage
            query={searchQuery}
            onSearchQueryChange={(nextQ) => {
              setSearchQuery(nextQ);
              window.history.pushState({}, "", `/search?q=${encodeURIComponent(nextQ)}`);
            }}
            onBackToHome={() => {
              window.history.pushState({}, "", "/");
              handleNavigate("home");
            }}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
            onSelectProduct={setSelectedProduct}
            onNavigateCategory={(cat) => {
              window.history.pushState({}, "", "/");
              handleNavigate("category", cat);
            }}
          />
        ) : currentPage === "deals" ? (
          <DealsPage
            onBackToHome={() => handleNavigate("home")}
            onNavigate={handleNavigate}
          />
        ) : currentPage === "brand-store" ? (
          <BrandStorePage
            key={selectedBrandStore}
            brandId={selectedBrandStore}
            onBack={() => handleNavigate("category")}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
            onSelectProduct={setSelectedProduct}
          />
        ) : (
          <CategoryPage
            key={`${initialCategory}-${initialBrand}`}
            onBackToHome={() => handleNavigate("home")}
            onVisitStore={(brandId) =>
              handleNavigate("brand-store", "All Categories", "all", brandId)
            }
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
            initialCategory={initialCategory}
            initialBrand={initialBrand}
            onSelectProduct={setSelectedProduct}
          />
        )}
      </main>

      {/* Global Shopping Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        onProceedToCheckout={handleOpenCheckout}
      />

      {/* Interactive Product Detail Modal (with 5 Related Images Gallery Below) */}
      {selectedProduct && (
        <ProductDetailModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          wishlist={wishlist}
          onBuyNow={(prod) => {
            handleAddToCart(prod);
            setSelectedProduct(null);
            handleOpenCheckout();
          }}
        />
      )}

      {/* Login & Create Account Modal (Blurred Backdrop Overlay) */}
      <AuthModal
        key={`${isAuthOpen}-${authInitialMode}`}
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingCheckoutAfterLogin(false);
        }}
        initialMode={authInitialMode}
        onAuthSuccess={(userData) => {
          setCurrentUser(userData);
          localStorage.setItem("shopgenie_user", JSON.stringify(userData));
          if (pendingCheckoutAfterLogin) {
            setPendingCheckoutAfterLogin(false);
            setIsCheckoutOpen(true);
          }
        }}
      />

      {/* Dedicated Voice & Shopping Copilot Modal (Blurred Backdrop Overlay) */}
      <AICopilotModal
        isOpen={isAICopilotOpen}
        onClose={() => setIsAICopilotOpen(false)}
        onAddToCart={handleAddToCart}
        onSelectProduct={setSelectedProduct}
      />

      {/* Interactive Checkout & Order Confirmation Modal (Blurred Backdrop Overlay) */}
      <CheckoutModal
        key={`${isCheckoutOpen}-${currentUser?.email || currentUser?.name || "guest"}`}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        setCart={setCart}
        currentUser={currentUser}
        onRequireLogin={() => {
          setIsCheckoutOpen(false);
          setPendingCheckoutAfterLogin(true);
          setAuthInitialMode("login");
          setIsAuthOpen(true);
        }}
      />

      {/* Floating AI Voice Copilot Pill (Instant Global Access) */}
      <button
        type="button"
        className="floating-ai-copilot-pill"
        onClick={() => setIsAICopilotOpen(true)}
        title="Ask Shop Genie AI with Voice"
        aria-label="Open Shop Genie AI Shopping Copilot"
      >
        <span className="floating-ai-icon">
          <Sparkles size={15} />
        </span>
        <span className="floating-ai-text">AI Help</span>
        <span className="floating-ai-pulse"></span>
      </button>

      {/* Reference Dark Footer */}
      <Footer onNavigate={handleNavigate} />
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
