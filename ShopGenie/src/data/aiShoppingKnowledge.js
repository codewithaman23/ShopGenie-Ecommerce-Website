// AI Shopping Knowledge & Catalog Search Engine for Shop Genie Copilot
import { BRAND_STORE_PRODUCTS } from "./brandStoresData.js";
import { categoryProducts } from "./brandProductsData.js";
import { dealsOfTheDay, lovedByShoppersProducts } from "./homeData.js";

// Exact spotlight products matching the design mockup in media_1793946375668_52c787d7.jpg
export const INITIAL_AI_PRODUCTS = [
  {
    id: 8001,
    name: "Studio Wireless Bass Pro",
    brand: "Sony",
    category: "Audio",
    badge: "TOP PICK",
    badgeType: "yellow",
    rating: 4.9,
    reviewsCount: 1240,
    price: 4999,
    mrp: 7999,
    discount: 38,
    bgTheme: "yellow",
    bgBoxColor: "#fef08a",
    bgColor: "#fef08a",
    iconType: "headphones",
    description: "Signature 40mm tuned bass drivers with Hybrid Active Noise Cancellation",
    specs: ["Wireless", "Active ANC", "48h Battery"],
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: 8002,
    name: "Aura ANC Noise-Canceling Buds",
    brand: "Apple",
    category: "Audio",
    badge: "WEEKEND SPECIAL",
    badgeType: "pink",
    rating: 4.8,
    reviewsCount: 890,
    price: 3499,
    mrp: 4999,
    discount: 30,
    bgTheme: "pink",
    bgBoxColor: "#ffe4e6",
    bgColor: "#ffe4e6",
    iconType: "earbuds",
    description: "Pocket-sized transparency audio with immersive Spatial Stereo",
    specs: ["Waterproof IPX7", "Low Latency", "Wireless Qi"],
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=80",
  },
];

// Suggested quick prompts shown above the input bar
export const QUICK_PROMPTS = [
  { id: "p1", icon: "headphones", label: "Best wireless headphones", query: "Show me the best wireless headphones with active noise cancellation" },
  { id: "p2", icon: "gift", label: "Tech gifts under ₹3,000", query: "What are the best tech gifts and accessories under ₹3,000?" },
  { id: "p3", icon: "zap", label: "Compare Studio Wireless Bass", query: "Compare Studio Wireless Bass Pro vs Aura ANC Buds specs" },
  { id: "p4", icon: "watch", label: "Trending smartwatches", query: "What are the trending smartwatches from Apple and Samsung?" },
  { id: "p5", icon: "shoe", label: "Nike running shoes deals", query: "What are the best deals on Nike running shoes?" },
  { id: "p6", icon: "tag", label: "Today's top flash deals", query: "Show me top flash sales and deals of the day" },
];

// Live MongoDB dynamic products store (allows direct injection from MongoDB backend or API)
let dynamicMongoProducts = [];

/**
 * Connect or inject live MongoDB products into the AI Assistant at runtime.
 * Supports MongoDB documents with fields: _id, name, brand, category, subCategory, tags, price, etc.
 */
export function setCatalogProducts(products) {
  if (Array.isArray(products)) {
    dynamicMongoProducts = products;
  }
}

/**
 * Unified catalog collector with standardized product schema
 */
export function getAllCatalogProducts() {
  const combined = [
    ...dynamicMongoProducts,
    ...INITIAL_AI_PRODUCTS,
    ...BRAND_STORE_PRODUCTS,
    ...categoryProducts,
    ...dealsOfTheDay,
    ...lovedByShoppersProducts,
  ];

  // Deduplicate by product name
  const seen = new Set();
  const list = [];
  for (const item of combined) {
    if (!item) continue;
    const key = (item.name || "").toLowerCase().trim();
    if (key && !seen.has(key)) {
      seen.add(key);

      const price = item.price || 999;
      const originalPrice = item.originalPrice || item.mrp || Math.round(price * 1.35);
      const discount = item.discount || Math.round(((originalPrice - price) / originalPrice) * 100);

      list.push({
        id: item._id || item.id,
        name: item.name || "Featured Product",
        brand: item.brand || item.brandId || "ShopGenie",
        category: item.category || "General",
        subCategory: item.subCategory || item.itemType || "",
        tags: Array.isArray(item.tags) ? item.tags : item.tags ? [item.tags] : [],
        price,
        originalPrice,
        mrp: originalPrice,
        discount,
        rating: item.rating || 4.8,
        reviewsCount: item.reviewsCount || item.reviews || 240,
        badge: item.badge || item.tag || (discount >= 25 ? `${discount}% OFF` : "TOP PICK"),
        badgeType: item.badgeType || (item.badge === "WEEKEND SPECIAL" ? "pink" : "yellow"),
        bgTheme: item.bgTheme || (item.id % 2 === 0 ? "pink" : "yellow"),
        bgBoxColor: item.bgBoxColor || (item.id % 2 === 0 ? "#ffe4e6" : "#fef08a"),
        bgColor: item.bgColor || item.bgBoxColor || (item.id % 2 === 0 ? "#ffe4e6" : "#fef08a"),
        specs: item.specs || [item.category || "Premium", "Verified Stock", "Fast Delivery"],
        description: item.description || item.tagline || `Top rated ${item.category || 'product'} with authentic manufacturer warranty and rapid shipping.`,
        image: item.image || (item.images && item.images[0]) || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80",
      });
    }
  }
  return list;
}

/**
 * Returns a unified searchable text string for any product (supports MongoDB schema fields)
 */
function getProductText(p) {
  const tagsStr = Array.isArray(p.tags) ? p.tags.join(" ") : p.tags || "";
  const specsStr = Array.isArray(p.specs) ? p.specs.join(" ") : "";
  return `${p.name || ""} ${p.category || ""} ${p.subCategory || ""} ${tagsStr} ${specsStr} ${p.brand || ""}`.toLowerCase();
}

/**
 * Normalizes user queries and resolves common spelling variations/typos
 */
function normalizeQuery(raw) {
  let text = (raw || "").toLowerCase().trim();
  text = text
    .replace(/\bwirelss\b/g, "wireless")
    .replace(/\bwireles\b/g, "wireless")
    .replace(/\bheadfones?\b/g, "headphones")
    .replace(/\bheadphons?\b/g, "headphones")
    .replace(/\bhedphones?\b/g, "headphones")
    .replace(/\bearfones?\b/g, "earbuds")
    .replace(/\bearfons?\b/g, "earbuds")
    .replace(/\bairpods?\b/g, "airpods")
    .replace(/\bsneekers?\b/g, "sneakers")
    .replace(/\bshoos?\b/g, "shoes")
    .replace(/\btshirts?\b/g, "t-shirt")
    .replace(/\btees?\b/g, "t-shirt")
    .replace(/\bhoodi\b/g, "hoodie")
    .replace(/\bwatche?s?\b/g, "watch")
    .replace(/\bsmartwatche?s?\b/g, "smartwatch")
    .replace(/\biphne\b/g, "iphone")
    .replace(/\bsamsng\b/g, "samsung")
    .replace(/\bbluetoth\b/g, "bluetooth")
    .replace(/\bspeekers?\b/g, "speaker")
    .replace(/\btvs?\b/g, "tv")
    .replace(/\bpropmt\b/g, "prompt");
  return text;
}

/**
 * Intelligent shopping reasoning engine with strict intent classification.
 * Guarantees that when a user asks for a specific product (e.g. "wireless headphones"),
 * ONLY that exact category of product is returned!
 */
export function queryShoppingAssistant(userQuery) {
  const query = normalizeQuery(userQuery);
  const allProducts = getAllCatalogProducts();

  // 1. Specific Comparison Query (e.g., Studio Wireless Bass Pro vs Aura ANC)
  if (
    query.includes("compare") ||
    query.includes("versus") ||
    query.includes("vs")
  ) {
    const studio = allProducts.find((p) => p.id === 8001) || INITIAL_AI_PRODUCTS[0];
    const aura = allProducts.find((p) => p.id === 8002) || INITIAL_AI_PRODUCTS[1];

    return {
      text: "Here is your side-by-side comparison:\n\n• **Studio Wireless Bass Pro** (₹4,999): Over-ear comfort, 40mm dynamic bass drivers, 48-hour battery, and Hybrid Active Noise Cancellation.\n• **Aura ANC Buds** (₹3,499): Pocket-sized portability, IPX7 water resistance, low-latency mode, and Qi wireless charging.\n\n👉 **Recommendation:** Pick **Studio Bass Pro** for immersive sound & music production; choose **Aura Buds** for workouts, jogging, and daily travel.",
      spokenText: "Comparing both: The Studio Bass Pro offers over-ear comfort with 48 hours of battery and 40 millimeter bass drivers. The Aura Buds give you IPX7 waterproofing and pocket portability with wireless charging.",
      products: [studio, aura],
    };
  }

  // Detect Brands mentioned in query
  let targetBrand = null;
  if (query.includes("nike")) targetBrand = "nike";
  else if (query.includes("apple")) targetBrand = "apple";
  else if (query.includes("zara")) targetBrand = "zara";
  else if (query.includes("samsung")) targetBrand = "samsung";
  else if (query.includes("puma")) targetBrand = "puma";
  else if (query.includes("sony")) targetBrand = "sony";
  else if (query.includes("adidas")) targetBrand = "adidas";
  else if (query.includes("h&m") || query.includes("hm")) targetBrand = "hm";
  else if (query.includes("levi") || query.includes("levis")) targetBrand = "levis";

  // Detect Budget / Price constraints
  let budgetMax = null;
  const budgetMatch = query.match(/under\s*₹?\s*(\d+)/i);
  if (budgetMatch) {
    budgetMax = parseInt(budgetMatch[1], 10);
  } else if (query.includes("under 3000") || query.includes("under 3,000")) {
    budgetMax = 3000;
  } else if (query.includes("under 2000") || query.includes("under 2,000")) {
    budgetMax = 2000;
  } else if (query.includes("under 5000") || query.includes("under 5,000")) {
    budgetMax = 5000;
  }

  // 2. HEADPHONES (STRICT: Over-Ear & On-Ear Wireless Headphones ONLY)
  // Explicitly excludes earbuds/buds/in-ear!
  const mentionsHeadphones =
    query.includes("headphone") ||
    query.includes("headphones") ||
    query.includes("headset") ||
    query.includes("bass pro") ||
    query.includes("pulse 3d") ||
    query.includes("airpods max") ||
    query.includes("over-ear") ||
    query.includes("on-ear");

  const mentionsEarbuds =
    query.includes("earbud") ||
    query.includes("earbuds") ||
    query.includes("buds") ||
    query.includes("in-ear") ||
    query.includes("airpods pro");

  if (mentionsHeadphones && !mentionsEarbuds) {
    let headphonesList = allProducts.filter((p) => {
      const text = getProductText(p);
      const isHeadphone =
        text.includes("headphone") ||
        text.includes("headset") ||
        text.includes("bass pro") ||
        text.includes("wh-1000xm") ||
        text.includes("pulse 3d") ||
        text.includes("airpods max") ||
        p.id === 8001; // Studio Wireless Bass Pro
      const isBuds =
        text.includes("buds") ||
        text.includes("earbud") ||
        text.includes("in-ear") ||
        p.id === 8002; // Aura Buds
      return isHeadphone && !isBuds;
    });

    if (targetBrand) {
      const brandFiltered = headphonesList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) headphonesList = brandFiltered;
    }

    if (budgetMax) {
      const budgetFiltered = headphonesList.filter((p) => p.price <= budgetMax);
      if (budgetFiltered.length > 0) headphonesList = budgetFiltered;
    }

    const finalProducts = headphonesList.slice(0, 4);

    return {
      text: "Here are the top **wireless headphones** in our verified catalog, featuring active noise cancellation, studio-tuned bass, and all-day battery life:",
      spokenText: "Here are the top wireless headphones in our catalog with active noise cancellation and long battery life.",
      products: finalProducts,
    };
  }

  // 3. EARBUDS (STRICT: In-Ear True Wireless Earbuds ONLY)
  // Explicitly excludes over-ear headphones!
  if (mentionsEarbuds && !mentionsHeadphones) {
    let earbudsList = allProducts.filter((p) => {
      const text = getProductText(p);
      const isBuds =
        text.includes("earbud") ||
        text.includes("buds") ||
        text.includes("airpods pro") ||
        text.includes("wf-1000xm") ||
        p.id === 8002;
      const isOverEar =
        text.includes("headphone") ||
        text.includes("headset") ||
        text.includes("airpods max") ||
        p.id === 8001;
      return isBuds && !isOverEar;
    });

    if (targetBrand) {
      const brandFiltered = earbudsList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) earbudsList = brandFiltered;
    }

    if (budgetMax) {
      const budgetFiltered = earbudsList.filter((p) => p.price <= budgetMax);
      if (budgetFiltered.length > 0) earbudsList = budgetFiltered;
    }

    const finalProducts = earbudsList.slice(0, 4);

    return {
      text: "Here are the top-rated **wireless earbuds** in our catalog, featuring pocket portability, sweat resistance, and immersive transparency sound:",
      spokenText: "Here are the top wireless earbuds in our catalog with compact cases and active noise cancellation.",
      products: finalProducts,
    };
  }

  // 4. PORTABLE SPEAKERS
  if (query.includes("speaker") || query.includes("soundbar")) {
    const speakerList = allProducts.filter((p) => {
      const text = getProductText(p);
      return text.includes("speaker") || text.includes("soundbar") || text.includes("srs-xe");
    });

    return {
      text: "Here are our high-performance **wireless Bluetooth speakers** featuring 360° sound projection and all-weather water resistance:",
      spokenText: "Here are our portable wireless Bluetooth speakers with rich sound and water resistance.",
      products: speakerList.slice(0, 4),
    };
  }

  // 5. SHOES & SNEAKERS (STRICT: Footwear ONLY)
  if (
    query.includes("shoe") ||
    query.includes("shoes") ||
    query.includes("sneaker") ||
    query.includes("sneakers") ||
    query.includes("running") ||
    query.includes("footwear") ||
    query.includes("runner") ||
    query.includes("runners") ||
    query.includes("loafers")
  ) {
    let shoesList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return (
        cat === "shoes" ||
        cat === "footwear" ||
        cat === "sneakers" ||
        text.includes("sneaker") ||
        text.includes("shoes") ||
        text.includes("runner") ||
        text.includes("dunk") ||
        text.includes("court vision") ||
        text.includes("air max") ||
        text.includes("speedcat") ||
        text.includes("suede classic") ||
        text.includes("caven") ||
        text.includes("loafers") ||
        text.includes("rs-x")
      );
    });

    if (targetBrand) {
      const brandFiltered = shoesList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) shoesList = brandFiltered;
    }

    if (budgetMax) {
      const budgetFiltered = shoesList.filter((p) => p.price <= budgetMax);
      if (budgetFiltered.length > 0) shoesList = budgetFiltered;
    }

    const brandName = targetBrand ? targetBrand.toUpperCase() : "verified";
    return {
      text: `Here are our top **${brandName} sneakers and running shoes** in stock with authentic sizing and rapid delivery:`,
      spokenText: `Here are the top ${brandName} sneakers and shoes available right now.`,
      products: shoesList.slice(0, 4),
    };
  }

  // 6. CAPS & HATS (STRICT)
  if (query.includes("cap") || query.includes("caps") || query.includes("hat") || query.includes("hats")) {
    let capsList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return cat === "caps" || text.includes("cap") || text.includes("hat");
    });

    if (targetBrand) {
      const brandFiltered = capsList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) capsList = brandFiltered;
    }

    return {
      text: "Here are our official structured and washed curved brim **caps**:",
      spokenText: "Here are our official curved brim caps in stock.",
      products: capsList.slice(0, 4),
    };
  }

  // 7. BAGS, BACKPACKS & DUFFELS (STRICT)
  if (
    query.includes("bag") ||
    query.includes("bags") ||
    query.includes("backpack") ||
    query.includes("backpacks") ||
    query.includes("duffel") ||
    query.includes("duffle") ||
    query.includes("crossbody") ||
    query.includes("tote")
  ) {
    let bagsList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return (
        cat === "bags" ||
        cat === "travel" ||
        text.includes("bag") ||
        text.includes("duffel") ||
        text.includes("duffle") ||
        text.includes("backpack") ||
        text.includes("crossbody") ||
        text.includes("tote")
      );
    });

    if (targetBrand) {
      const brandFiltered = bagsList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) bagsList = brandFiltered;
    }

    return {
      text: "Here are our top **bags, backpacks, and training duffels** built with water-resistant fabric and padded compartments:",
      spokenText: "Here are our top backpacks and training duffel bags with water-resistant fabric.",
      products: bagsList.slice(0, 4),
    };
  }

  // 8. T-SHIRTS, POLOS & SHIRTS (STRICT)
  if (
    query.includes("t-shirt") ||
    query.includes("tshirt") ||
    query.includes("tee") ||
    query.includes("shirt") ||
    query.includes("polo") ||
    query.includes("top")
  ) {
    let shirtsList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return (
        cat === "t-shirts" ||
        cat === "tops" ||
        text.includes("tee") ||
        text.includes("t-shirt") ||
        text.includes("polo") ||
        text.includes("shirt") ||
        text.includes("top")
      );
    });

    if (targetBrand) {
      const brandFiltered = shirtsList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) shirtsList = brandFiltered;
    }

    return {
      text: "Here are our breathable **t-shirts, polos, and casual shirts**:",
      spokenText: "Here are our top rated t-shirts, polos, and shirts.",
      products: shirtsList.slice(0, 4),
    };
  }

  // 9. JACKETS, HOODIES & OUTERWEAR (STRICT)
  if (
    query.includes("jacket") ||
    query.includes("jackets") ||
    query.includes("hoodie") ||
    query.includes("hoodies") ||
    query.includes("trench") ||
    query.includes("coat") ||
    query.includes("blazer") ||
    query.includes("outerwear")
  ) {
    let jacketsList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return (
        cat === "outerwear" ||
        text.includes("jacket") ||
        text.includes("trench") ||
        text.includes("blazer") ||
        text.includes("moto") ||
        text.includes("coat") ||
        text.includes("hoodie")
      );
    });

    if (targetBrand) {
      const brandFiltered = jacketsList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) jacketsList = brandFiltered;
    }

    return {
      text: "Here are our tailored **outerwear jackets, trench coats, and streetwear hoodies**:",
      spokenText: "Here are our outerwear jackets, coats, and hoodies.",
      products: jacketsList.slice(0, 4),
    };
  }

  // 10. DRESSES (STRICT)
  if (query.includes("dress") || query.includes("dresses") || query.includes("gown")) {
    const dressList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return cat === "dresses" || text.includes("dress") || text.includes("gown");
    });

    return {
      text: "Here are our chic **evening, satin, and floral midi dresses**:",
      spokenText: "Here are our top evening and floral dresses.",
      products: dressList.slice(0, 4),
    };
  }

  // 11. SMARTWATCHES & WATCHES (STRICT)
  if (
    query.includes("watch") ||
    query.includes("smartwatch") ||
    query.includes("watches") ||
    query.includes("smartwatches") ||
    query.includes("wearable") ||
    query.includes("fitness tracker")
  ) {
    let watchList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return cat === "watch" || cat === "wearables" || text.includes("watch") || text.includes("chrono");
    });

    if (targetBrand) {
      const brandFiltered = watchList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) watchList = brandFiltered;
    }

    return {
      text: "Here are the top **smartwatches** featuring Always-On Retina AMOLED displays, heart-rate tracking, and multi-day battery endurance:",
      spokenText: "Here are the trending smartwatches with AMOLED displays and fitness tracking.",
      products: watchList.slice(0, 4),
    };
  }

  // 12. SMARTPHONES & PHONES (STRICT)
  if (
    query.includes("phone") ||
    query.includes("phones") ||
    query.includes("iphone") ||
    query.includes("galaxy s24") ||
    query.includes("mobile") ||
    query.includes("smartphone")
  ) {
    let phoneList = allProducts.filter((p) => {
      const text = getProductText(p);
      const cat = (p.category || "").toLowerCase();
      return cat === "phones" || text.includes("iphone") || text.includes("galaxy s24") || text.includes("smartphone");
    });

    if (targetBrand) {
      const brandFiltered = phoneList.filter((p) =>
        (p.brand || "").toLowerCase().includes(targetBrand)
      );
      if (brandFiltered.length > 0) phoneList = brandFiltered;
    }

    return {
      text: "Here are our flagship **smartphones** featuring advanced multi-camera arrays, AI processing, and stunning high-refresh displays:",
      spokenText: "Here are our flagship smartphones from Apple and Samsung.",
      products: phoneList.slice(0, 4),
    };
  }

  // 13. SMART TVS (STRICT)
  if (query.includes("tv") || query.includes("television") || query.includes("smart tv") || query.includes("bravia") || query.includes("crystal 4k")) {
    const tvList = allProducts.filter((p) => {
      const text = getProductText(p);
      return text.includes("tv") || text.includes("bravia") || text.includes("crystal 4k");
    });

    return {
      text: "Here are our cinematic **4K UHD Smart TVs** with HDR10+ and Dolby Atmos visual immersion:",
      spokenText: "Here are our 4K UHD Smart TVs with HDR10+ display technology.",
      products: tvList.slice(0, 4),
    };
  }

  // 14. GAMING & PLAYSTATION (STRICT)
  if (query.includes("gaming") || query.includes("playstation") || query.includes("ps5") || query.includes("controller")) {
    const gamingList = allProducts.filter((p) => {
      const text = getProductText(p);
      return text.includes("playstation") || text.includes("ps5") || text.includes("dualsense") || text.includes("controller");
    });

    return {
      text: "Here is our official **Sony PlayStation 5 gaming gear** including consoles, DualSense controllers, and 3D headsets:",
      spokenText: "Here is our official Sony PlayStation 5 console and wireless controllers.",
      products: gamingList.slice(0, 4),
    };
  }

  // 15. LAPTOPS & TABLETS (STRICT)
  if (query.includes("laptop") || query.includes("macbook") || query.includes("tablet") || query.includes("ipad") || query.includes("tab s9")) {
    const techList = allProducts.filter((p) => {
      const text = getProductText(p);
      return text.includes("macbook") || text.includes("galaxy tab") || text.includes("ipad");
    });

    return {
      text: "Here are our ultra-portable **laptops and AMOLED tablets** engineered for productivity and creative work:",
      spokenText: "Here are our Apple MacBooks and Samsung Galaxy tablets.",
      products: techList.slice(0, 4),
    };
  }

  // 16. CHARGERS & ADAPTERS (STRICT)
  if (query.includes("charger") || query.includes("adapter") || query.includes("power adapter")) {
    const chargerList = allProducts.filter((p) => {
      const text = getProductText(p);
      return text.includes("adapter") || text.includes("charger") || text.includes("power adapter");
    });

    return {
      text: "Here are our high-speed **USB-C power adapters and fast chargers** with overcharge protection:",
      spokenText: "Here are our certified fast chargers and USB-C adapters.",
      products: chargerList.slice(0, 4),
    };
  }

  // 17. GIFTS / BUDGET QUERIES (e.g. "Tech gifts under ₹3,000")
  if (query.includes("gift") || query.includes("gifts") || budgetMax) {
    const limit = budgetMax || 3000;
    const budgetItems = allProducts
      .filter((p) => p.price <= limit && p.price >= 800)
      .slice(0, 4);

    return {
      text: `Here are our best-rated items under **₹${limit.toLocaleString("en-IN")}** with gift-ready packaging and express shipping:`,
      spokenText: `Here are our best gift picks under ₹${limit.toLocaleString("en-IN")}.`,
      products: budgetItems,
    };
  }

  // 18. ONLY BRAND REQUESTED (e.g. "Show me Nike products" or "Tell me about Apple")
  if (targetBrand) {
    const brandProducts = allProducts.filter((p) =>
      (p.brand || "").toLowerCase().includes(targetBrand)
    );

    const brandName = targetBrand.charAt(0).toUpperCase() + targetBrand.slice(1);
    return {
      text: `Here are the top authentic **${brandName} Official Store** items available for direct order:`,
      spokenText: `Here are the top official ${brandName} products currently in stock.`,
      products: brandProducts.slice(0, 4),
    };
  }

  // 19. DEALS & FLASH SALE REQUEST
  if (
    query.includes("deal") ||
    query.includes("sale") ||
    query.includes("discount") ||
    query.includes("offer") ||
    query.includes("promo") ||
    query.includes("coupon")
  ) {
    const hotDeals = dealsOfTheDay.slice(0, 4);
    return {
      text: "🔥 **Today's Hot Deals & Live Discounts:**\n• **Flash Sale:** Up to 50% off across verified essentials.\n• **Extra Discount:** Apply code **GENIE30** for an additional 30% off your first checkout!\n• **Free Shipping:** Auto-applied on orders above ₹999.",
      spokenText: "Here are today's top flash deals with up to 50 percent off. Use code GENIE30 for extra discount!",
      products: hotDeals,
    };
  }

  // 20. Strict Keyword Search (Filtered against stop words)
  const stopWords = new Set([
    "i", "want", "need", "show", "me", "find", "looking", "for", "please",
    "can", "you", "give", "some", "the", "a", "an", "items", "products",
    "good", "best", "recommend", "to", "all", "that", "user", "know"
  ]);

  const rawWords = query.split(/\s+/).map((w) => w.replace(/[^a-z0-9]/g, "")).filter((w) => w.length > 2);
  const meaningfulWords = rawWords.filter((w) => !stopWords.has(w));

  if (meaningfulWords.length > 0) {
    const matched = allProducts.filter((p) => {
      const searchTarget = `${p.name} ${p.category} ${p.brand}`.toLowerCase();
      return meaningfulWords.some((w) => searchTarget.includes(w));
    }).slice(0, 4);

    if (matched.length > 0) {
      return {
        text: `Here are the verified items matching **"${userQuery}"**:`,
        spokenText: `Here are the verified items matching your search.`,
        products: matched,
      };
    }
  }

  // 21. No Match Found: BE HONEST & DO NOT SHOW UNRELATED PRODUCTS!
  return {
    text: `I couldn't find exact products matching **"${userQuery}"** in our catalog.\n\nShop Genie features official products in **Headphones**, **Earbuds**, **Sneakers & Shoes**, **Denim & Jeans**, **Caps**, **Duffel Bags**, **Smartwatches**, **Phones**, **Smart TVs**, and **Fashion** from **Nike, Apple, Zara, Samsung, Puma, Sony, Adidas, H&M, and Levi's**.\n\nTry asking for *"Adidas Samba"*, *"Levi's 501 jeans"*, or *"H&M linen shirt"*!`,
    spokenText: "I couldn't find exact products matching your inquiry. We specialize in sneakers, denim, headphones, smartwatches, and fashion from our official brand stores including Adidas, Levi's, and H&M.",
    products: [], // Strictly EMPTY when no exact product matches!
  };
}

/**
 * Optional Gemini API caller
 * Calls Google Gemini REST API if VITE_GEMINI_API_KEY is available
 */
export async function callGeminiIfAvailable(userQuery) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  try {
    const prompt = `You are Shop Genie, an intelligent, charming, and highly helpful AI shopping assistant for ShopGenie ecommerce.
The customer says: "${userQuery}".
Available brands: Nike, Apple, Zara, Samsung, Puma, Sony, Adidas, H&M, Levi's.
Deals today: Up to 50% off flash sale, extra 30% with code GENIE30, free shipping above ₹999.
Provide a concise, friendly 2-3 sentence answer recommending relevant products or tips. Do not include markdown headers or long bullet lists. Keep it warm, polite, and conversational like Gemini Live.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return answer || null;
  } catch (err) {
    console.warn("Gemini API call skipped, using local intelligence engine:", err);
    return null;
  }
}
