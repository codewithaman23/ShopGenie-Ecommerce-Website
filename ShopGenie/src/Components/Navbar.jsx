import { useState, useEffect, useRef } from "react";
import "./Navbar.css";
import {
  ShoppingBag,
  Heart,
  UserRound,
  Menu,
  X,
  Search,
  Sparkles,
  Mic,
  Loader2,
  Clock,
  TrendingUp,
} from "lucide-react";

function Navbar({
  cartCount,
  wishlistCount,
  onCartOpen,
  currentPage = "home",
  onNavigate,
  onSearch,
  onAuthOpen,
  currentUser,
  onLogout,
  onOpenAICopilot,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState({ products: [], brands: [], categories: [] });
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isMicListening, setIsMicListening] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopgenie_recent_searches") || "[]");
    } catch {
      return [];
    }
  });
  const searchBoxRef = useRef(null);
  const TRENDING_SEARCHES = ["Nike shoes", "Adidas sneakers", "Wireless headphones", "Levi's jeans"];

  // Close autocomplete dropdown on click outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // 300ms debounced autocomplete fetch with AbortController
  useEffect(() => {
    const q = searchValue.trim();
    if (!q) {
      setSuggestions({ products: [], brands: [], categories: [] });
      setIsSuggestLoading(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setIsSuggestLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setSuggestions({
            products: data.products || [],
            brands: data.brands || [],
            categories: data.categories || [],
          });
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setSuggestions({ products: [], brands: [], categories: [] });
        }
      } finally {
        setIsSuggestLoading(false);
        setActiveIndex(-1);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchValue]);

  const saveRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [clean, ...recentSearches.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setRecentSearches(updated);
    localStorage.setItem("shopgenie_recent_searches", JSON.stringify(updated));
  };

  const triggerSearch = (queryText) => {
    const q = (queryText ?? searchValue).trim();
    if (!q) return;
    setSearchValue(q);
    setIsSearchFocused(false);
    closeMenu();
    saveRecentSearch(q);
    if (onSearch) {
      onSearch(q);
    } else {
      handleNavClick("category");
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onstart = () => setIsMicListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) triggerSearch(transcript);
    };
    recognition.onend = () => setIsMicListening(false);
    recognition.onerror = () => setIsMicListening(false);
    recognition.start();
  };

  const highlightMatch = (text, query) => {
    if (!query.trim()) return text;
    const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.trim().length);
    const after = text.slice(idx + query.trim().length);
    return (
      <>
        {before}
        <mark className="nav-suggest-mark">{match}</mark>
        {after}
      </>
    );
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleNavClick = (page, anchorId) => {
    closeMenu();
    if (onNavigate) {
      onNavigate(page);
    }
    if (anchorId) {
      setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const flatItems = [
      ...suggestions.products.map((p) => p.name),
      ...suggestions.brands,
      ...suggestions.categories,
    ];
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      triggerSearch(flatItems[activeIndex]);
    } else {
      triggerSearch(searchValue);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-top-row">
        {/* Logo */}
        <div className="navbar-left">
          <a
            href="#home"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("home");
            }}
          >
            <span className="logo-icon">
              <ShoppingBag size={20} />
            </span>
            Shop<span>Genie.</span>
          </a>

          {/* Desktop Navigation links */}
          <nav className="desktop-nav-links">
            <a
              href="#shop"
              className={currentPage === "home" ? "nav-link active" : "nav-link"}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("home", "deals-section");
              }}
            >
              Shop
            </a>

            <a
              href="#categories"
              className={
                currentPage === "category" ? "nav-link active" : "nav-link"
              }
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("category");
              }}
            >
              Categories
            </a>

            <a
              href="#deals"
              className={currentPage === "deals" ? "nav-link active" : "nav-link"}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("deals");
              }}
            >
              Deals
            </a>

            <a
              href="#ai-assistant"
              className="nav-link ai-nav-pill"
              onClick={(e) => {
                e.preventDefault();
                if (onOpenAICopilot) {
                  onOpenAICopilot();
                } else {
                  handleNavClick("home", "ai-shopping-section");
                }
              }}
            >
              <Sparkles size={13} className="sparkle-nav-icon" />
              <span>AI Help</span>
            </a>
          </nav>
        </div>

        {/* Desktop Central Search Bar */}
        <div className="navbar-center desktop-search" ref={searchBoxRef}>
          <form className="nav-search-form" onSubmit={handleSearchSubmit}>
            <Search size={16} className="nav-search-icon" />
            <input
              type="text"
              placeholder="Search Nike, Adidas, shoes, headphones..."
              value={searchValue}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                const totalItems =
                  suggestions.products.length +
                  suggestions.brands.length +
                  suggestions.categories.length;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % Math.max(1, totalItems));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
                } else if (e.key === "Escape") {
                  setIsSearchFocused(false);
                }
              }}
            />
            {isSuggestLoading && <Loader2 size={15} className="nav-search-spinner" />}
            {searchValue && (
              <button
                type="button"
                className="nav-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchValue("");
                  setSuggestions({ products: [], brands: [], categories: [] });
                }}
              >
                <X size={14} />
              </button>
            )}
            <button
              type="button"
              className={`nav-search-mic ${isMicListening ? "is-listening" : ""}`}
              aria-label="Voice search"
              title="Voice search"
              onClick={handleVoiceSearch}
            >
              <Mic size={15} />
            </button>
            <button type="submit" className="nav-search-submit">
              Search
            </button>
          </form>

          {/* Autocomplete / Recent & Trending Dropdown */}
          {isSearchFocused && (
            <div className="nav-suggest-dropdown" role="listbox">
              {!searchValue.trim() ? (
                <>
                  {recentSearches.length > 0 && (
                    <div className="nav-suggest-section">
                      <div className="nav-suggest-head">
                        <span><Clock size={12} /> Recent Searches</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRecentSearches([]);
                            localStorage.removeItem("shopgenie_recent_searches");
                          }}
                        >
                          Clear
                        </button>
                      </div>
                      <div className="nav-suggest-chips">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            className="nav-suggest-chip"
                            onClick={() => triggerSearch(term)}
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="nav-suggest-section">
                    <div className="nav-suggest-head">
                      <span><TrendingUp size={12} /> Trending Searches</span>
                    </div>
                    <div className="nav-suggest-chips">
                      {TRENDING_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="nav-suggest-chip"
                          onClick={() => triggerSearch(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {suggestions.products.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`nav-suggest-item ${activeIndex === idx ? "is-active" : ""}`}
                      onClick={() => triggerSearch(p.name)}
                    >
                      {p.image && <img src={p.image} alt="" className="nav-suggest-thumb" />}
                      <div className="nav-suggest-info">
                        <span className="nav-suggest-name">{highlightMatch(p.name, searchValue)}</span>
                        <small>{p.brand} • ₹{Number(p.price).toLocaleString("en-IN")}</small>
                      </div>
                    </button>
                  ))}
                  {suggestions.brands.map((b, idx) => {
                    const flatIdx = suggestions.products.length + idx;
                    return (
                      <button
                        key={b}
                        type="button"
                        className={`nav-suggest-item ${activeIndex === flatIdx ? "is-active" : ""}`}
                        onClick={() => triggerSearch(b)}
                      >
                        <Search size={14} />
                        <span>Brand: <b>{highlightMatch(b, searchValue)}</b></span>
                      </button>
                    );
                  })}
                  {suggestions.categories.map((c, idx) => {
                    const flatIdx = suggestions.products.length + suggestions.brands.length + idx;
                    return (
                      <button
                        key={c}
                        type="button"
                        className={`nav-suggest-item ${activeIndex === flatIdx ? "is-active" : ""}`}
                        onClick={() => triggerSearch(c)}
                      >
                        <Search size={14} />
                        <span>Category: <b>{highlightMatch(c, searchValue)}</b></span>
                      </button>
                    );
                  })}
                  {!isSuggestLoading &&
                    suggestions.products.length === 0 &&
                    suggestions.brands.length === 0 &&
                    suggestions.categories.length === 0 && (
                      <div className="nav-suggest-empty">
                        Press Enter to search &ldquo;{searchValue}&rdquo;
                      </div>
                    )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Navbar actions */}
        <div className="navbar-right">
          {/* Wishlist Button */}
          <button
            type="button"
            className="icon-button wishlist-nav"
            aria-label={`Wishlist: ${wishlistCount} products`}
            onClick={() => {
              if (currentPage === "category") {
                document
                  .getElementById("category-products")
                  ?.scrollIntoView({ behavior: "smooth" });
              } else {
                document
                  .getElementById("loved-shoppers-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            <Heart size={19} />
            <span className="nav-count">{wishlistCount}</span>
          </button>

          {/* Account Button (desktop/tablet) */}
          {currentUser ? (
            <div className="nav-user-menu-wrap">
              <button
                type="button"
                className="nav-user-pill"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-label={`User profile: ${currentUser.name}`}
              >
                <span className="nav-user-avatar">
                  {currentUser.avatarInitial || currentUser.name?.charAt(0) || "U"}
                </span>
                <span className="nav-user-name">
                  {currentUser.name.split(" ")[0]}
                </span>
              </button>

              {userMenuOpen && (
                <div className="nav-user-dropdown">
                  <div className="nav-user-dropdown-header">
                    <strong>{currentUser.name}</strong>
                    <small>{currentUser.email}</small>
                  </div>
                  <button
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleNavClick("home", "loved-shoppers-section");
                    }}
                  >
                    My Wishlist ({wishlistCount})
                  </button>
                  <button
                    type="button"
                    className="nav-dropdown-item logout-item"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout?.();
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="icon-button account-button"
              aria-label="Sign in or register"
              title="Sign in / Create Account"
              onClick={() => onAuthOpen?.("login")}
            >
              <UserRound size={19} />
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            className="cart-button"
            onClick={onCartOpen}
          >
            <ShoppingBag size={18} />
            <span className="cart-label">Cart</span>
            <span className="cart-count">{cartCount}</span>
          </button>

          {/* Mobile menu trigger */}
          <button
            type="button"
            className="icon-button mobile-menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Row (visible on tablet and mobile) */}
      <div className="mobile-search-row">
        <form className="nav-search-form" onSubmit={handleSearchSubmit}>
          <Search size={16} className="nav-search-icon" />
          <input
            type="text"
            placeholder="Search products, brands..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <button type="submit" className="nav-search-submit">
            Search
          </button>
        </form>
      </div>

      {/* Mobile Drawer Menu (Full clean overlay) */}
      {menuOpen && (
        <div className="mobile-drawer-backdrop" onClick={closeMenu}>
          <nav
            className="mobile-drawer-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer-header">
              <span className="mobile-drawer-title">Navigation</span>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={closeMenu}
              >
                <X size={20} />
              </button>
            </div>

            <div className="mobile-drawer-links">
              <a
                href="#home"
                className={currentPage === "home" ? "drawer-link active" : "drawer-link"}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("home", "home");
                }}
              >
                Home
              </a>

              <a
                href="#categories"
                className={currentPage === "category" ? "drawer-link active" : "drawer-link"}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("category");
                }}
              >
                Categories & Famous Brands
              </a>

              <a
                href="#deals"
                className={currentPage === "deals" ? "drawer-link active" : "drawer-link"}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("deals");
                }}
              >
                Deals of the Day (Flash Sale)
              </a>

              <a
                href="#loved-shoppers"
                className="drawer-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("home", "loved-shoppers-section");
                }}
              >
                Loved by Shoppers
              </a>

              <a
                href="#ai-assistant"
                className="drawer-link ai-drawer-link"
                onClick={(e) => {
                  e.preventDefault();
                  closeMenu();
                  if (onOpenAICopilot) {
                    onOpenAICopilot();
                  } else {
                    handleNavClick("home", "ai-shopping-section");
                  }
                }}
              >
                <Sparkles size={16} />
                <span>AI Shopping Concierge</span>
              </a>
            </div>

            <div className="mobile-drawer-footer">
              <button
                type="button"
                className="drawer-account-btn"
                onClick={() => {
                  closeMenu();
                  if (currentUser) {
                    onLogout?.();
                  } else {
                    onAuthOpen?.("login");
                  }
                }}
              >
                <UserRound size={17} />
                <span>
                  {currentUser
                    ? `Log out (${currentUser.name.split(" ")[0]})`
                    : "My Account / Sign In"}
                </span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
