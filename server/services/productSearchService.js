import mongoose from "mongoose";
import { ObjectId } from "mongodb";
import { generateEmbedding, cosineSimilarity } from "./embeddingService.js";

const BRAND_COLLECTION_ALIASES = {
  nike: ["nike", "nike products"],
  adidas: ["adidas", "adidas products"],
  hm: ["hm", "handm", "handm products", "h&m", "h&m products"],
  levis: ["levis", "levis products", "levi's", "levi's products"],
  zara: ["zara", "zara products"],
  samsung: ["samsung", "samsung products"],
  puma: ["puma", "puma products"],
  sony: ["sony", "sony products"],
};

const EXCLUDED_COLLECTIONS = new Set([
  "users",
  "orders",
  "ai_analytics",
  "conversations",
  "user_preferences",
  "search_logs",
]);

const SYNONYM_GROUPS = [
  ["shoes", "shoe", "sneakers", "sneaker", "footwear", "kicks", "trainers"],
  ["tee", "tees", "t-shirt", "tshirt", "t-shirts"],
  ["mobile", "phone", "smartphone", "phones"],
  ["earphones", "headphones", "earbuds", "headset", "pods"],
  ["jeans", "denim", "trousers", "pants"],
  ["jacket", "hoodie", "sweatshirt", "coat"],
];

const KNOWN_DICTIONARY = [
  "nike",
  "adidas",
  "puma",
  "zara",
  "samsung",
  "sony",
  "levis",
  "sneakers",
  "shoes",
  "footwear",
  "headphones",
  "earbuds",
  "tshirt",
  "jacket",
  "hoodie",
  "jeans",
  "watch",
  "smartwatch",
  "running",
];

const STOP_WORDS = new Set([
  "show", "me", "find", "get", "give", "want", "need", "looking", "for", "with",
  "any", "some", "the", "a", "an", "is", "are", "was", "were", "can", "could",
  "you", "please", "pls", "plz", "tell", "about", "what", "which", "where",
  "product", "products", "item", "items", "thing", "things", "buy", "order",
  "price", "cost", "rate", "in", "on", "at", "of", "to", "from", "and", "or",
  "good", "best", "nice", "top", "cheap", "cheapest", "lowest", "affordable",
  "available", "have", "do", "does", "there", "this", "that", "these", "those",
  "similar", "like", "recommend", "suggest", "hello", "hi", "hey",
  // Hinglish stopwords
  "mujhe", "mujhko", "hame", "humko", "dikhao", "dikha", "dikhaiye", "batao",
  "chahiye", "chahie", "kya", "hai", "hain", "ho", "ka", "ke", "ki", "ko",
  "mein", "me", "se", "par", "aur", "ya", "koi", "kuch", "accha", "ache",
  "achha", "badhiya", "sabse", "wala", "wali", "wale", "rupay", "rupaye",
  "rupees", "rs", "inr", "kimat", "daam", "milega", "milenge", "sasta",
  "saste", "mahanga", "mahange", "karo", "do", "dena", "lena", "khareedna",
  // Hindi Devanagari stopwords
  "मुझे", "मुझको", "दिखाओ", "दिखाइए", "बताओ", "बताइए", "चाहिए", "क्या", "है",
  "हैं", "का", "के", "की", "को", "में", "से", "पर", "और", "या", "कोई", "कुछ",
  "अच्छा", "अच्छे", "बढ़िया", "बेहतरीन", "सबसे", "वाला", "वाली", "वाले", "रुपये",
  "रुपए", "कीमत", "दाम", "मिलेगा", "मिलेंगे", "करो", "दो", "प्रोडक्ट", "प्रोडक्ट्स", "सामान",
]);

const HINDI_HINGLISH_MAP = {
  // Categories / Products
  "जूते": "shoes", "जूता": "shoes", "jute": "shoes", "joota": "shoes", "joote": "shoes",
  "स्नीकर्स": "sneakers", "चप्पल": "shoes", "सैंडल": "shoes", "chappal": "shoes",
  "टी-शर्ट": "t-shirt", "टीशर्ट": "t-shirt", "शर्ट": "shirt", "कमीज": "shirt", "kameez": "shirt",
  "जींस": "jeans", "जीन्स": "jeans", "पैंट": "pants", "ट्राउजर": "trousers", "pant": "pants",
  "जैकेट": "jacket", "हुडी": "hoodie", "स्वेटशर्ट": "sweatshirt", "कोट": "coat",
  "ड्रेस": "dress", "कपड़े": "apparel", "कपड़ा": "apparel", "kapde": "apparel", "kapda": "apparel",
  "घड़ी": "watch", "स्मार्टवॉच": "smartwatch", "ghadi": "watch",
  "हेडफोन": "headphones", "हेडफोन्स": "headphones", "ईयरफोन": "earphones", "ईयरबड्स": "earbuds",
  "मोबाइल": "phone", "फोन": "phone", "स्मार्टफोन": "smartphone",
  "टीवी": "tv", "टेलीविजन": "tv", "मॉनिटर": "monitor", "एसी": "ac",
  "बैग": "bag", "बैकपैक": "backpack", "लैपटॉप": "laptop",
  // Brands
  "नाइकी": "nike", "नाइक": "nike", "एडिडास": "adidas", "अडिडास": "adidas",
  "प्यूमा": "puma", "पुमा": "puma", "ज़ारा": "zara", "जारा": "zara",
  "सैमसंग": "samsung", "सोनी": "sony", "लेवी": "levis", "लिवाइस": "levis", "लीवाइस": "levis",
  // Colors
  "काला": "black", "काले": "black", "काली": "black", "kala": "black", "kaala": "black", "kali": "black",
  "सफेद": "white", "सफ़ेद": "white", "safed": "white",
  "लाल": "red", "laal": "red",
  "नीला": "blue", "नीले": "blue", "नीली": "blue", "nila": "blue", "neela": "blue",
  "हरा": "green", "हरी": "green", "हरे": "green", "hara": "green",
  "पीला": "yellow", "गुलाबी": "pink", "ग्रे": "grey", "भूरा": "brown",
  // Gender / Attributes
  "पुरुष": "men", "पुरुषों": "men", "लड़का": "men", "लड़कों": "men", "आदमी": "men",
  "ladka": "men", "ladke": "men", "purush": "men",
  "महिला": "women", "महिलाओं": "women", "लड़की": "women", "लड़कियों": "women", "औरत": "women",
  "ladki": "women", "mahila": "women",
  "रनिंग": "running", "दौड़ने": "running", "जिम": "gym", "खेल": "sports", "स्पोर्ट्स": "sports",
  "वायरलेस": "wireless", "ब्लूटूथ": "bluetooth",
};

export function isHindiText(text = "") {
  if (/[\u0900-\u097F]/.test(text)) return true;
  return /\b(mujhe|dikhao|chahiye|jute|joota|joote|kapde|sasta|saste|ke andar|ke niche|ke neeche|se kam|rupay|rupaye|kimat|batao|kya hai|milega)\b/i.test(
    text
  );
}

function normalizeDevanagariDigits(str = "") {
  return str.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)));
}

function parsePriceToken(rawNum = "", suffix = "") {
  const num = Number(String(rawNum).replace(/,/g, ""));
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return /^k$/i.test(suffix) ? Math.round(num * 1000) : Math.round(num);
}

function normalizeHindiTerms(raw = "") {
  const tokens = raw.split(/\s+/).filter(Boolean);
  return tokens
    .map((tok) => {
      const cleaned = tok.replace(/[.,!?।]/g, "").toLowerCase();
      return HINDI_HINGLISH_MAP[cleaned] || HINDI_HINGLISH_MAP[tok] || cleaned;
    })
    .join(" ");
}

function expandSynonyms(term) {
  for (const group of SYNONYM_GROUPS) {
    if (group.includes(term)) return group;
  }
  return [term];
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function fuzzyCorrectTerm(term) {
  if (term.length < 4) return term;
  for (const word of KNOWN_DICTIONARY) {
    if (word === term) return term;
    if (levenshtein(term, word) <= 2) return word;
  }
  return term;
}

function extractPriceFromQuery(rawQuery) {
  let clean = normalizeDevanagariDigits(rawQuery);
  let extractedMin;
  let extractedMax;
  let inferredSort;

  if (/\b(cheap|cheapest|lowest|budget|affordable|sasta|saste)\b|सस्ता|सस्ते|कम दाम/i.test(clean)) {
    inferredSort = "price_asc";
  } else if (/\b(expensive|luxury|premium|mahanga|mahange)\b|महंगा|महंगे/i.test(clean)) {
    inferredSort = "price_desc";
  } else if (/\b(discount|deal|deals|offer|sale|chhoot)\b|ऑफर|छूट|सेल|डिस्काउंट/i.test(clean)) {
    inferredSort = "discount";
  }

  // Range patterns: "between 1000 and 3000", "1000 to 3000", "1000 से 3000"
  const rangeMatch = clean.match(
    /(?:between\s*)?₹?\s*(\d[\d,.]*)\s*(k)?\s*(?:and|to|-|से)\s*₹?\s*(\d[\d,.]*)\s*(k)?/i
  );
  if (rangeMatch) {
    const a = parsePriceToken(rangeMatch[1], rangeMatch[2]);
    const b = parsePriceToken(rangeMatch[3], rangeMatch[4]);
    if (a && b) {
      extractedMin = Math.min(a, b);
      extractedMax = Math.max(a, b);
      clean = clean.replace(rangeMatch[0], " ");
    }
  }

  // Max price in English, Hinglish, and Hindi (e.g. "under 3000", "3000 ke andar", "3000 के नीचे")
  const underBefore = clean.match(
    /(?:\b(?:under|below|less than|max|upto|within|budget)\b)\s*(?:rs\.?|rupees|inr|₹|रुपये|रुपए)?\s*(\d[\d,.]*)\s*(k)?(?=\s|$|[.,!?।])/i
  );
  if (underBefore) {
    extractedMax = parsePriceToken(underBefore[1], underBefore[2]);
    clean = clean.replace(underBefore[0], " ");
  } else {
    const underAfter = clean.match(
      /₹?\s*(\d[\d,.]*)\s*(k)?\s*(?:rs\.?|rupees|inr|रुपये|रुपए)?\s*(?:के नीचे|के अंदर|से कम|के भीतर|तक|ke niche|ke neeche|ke andar|se kam|tak)(?=\s|$|[.,!?।])/iu
    );
    if (underAfter) {
      extractedMax = parsePriceToken(underAfter[1], underAfter[2]);
      clean = clean.replace(underAfter[0], " ");
    }
  }

  // Min price in English, Hinglish, and Hindi
  const aboveBefore = clean.match(
    /(?:\b(?:above|over|more than|min)\b)\s*(?:rs\.?|rupees|inr|₹|रुपये|रुपए)?\s*(\d[\d,.]*)\s*(k)?(?=\s|$|[.,!?।])/i
  );
  if (aboveBefore) {
    extractedMin = parsePriceToken(aboveBefore[1], aboveBefore[2]);
    clean = clean.replace(aboveBefore[0], " ");
  } else {
    const aboveAfter = clean.match(
      /₹?\s*(\d[\d,.]*)\s*(k)?\s*(?:rs\.?|rupees|inr|रुपये|रुपए)?\s*(?:के ऊपर|से ज्यादा|से अधिक|ke upar|se zyada|se jyada)(?=\s|$|[.,!?।])/iu
    );
    if (aboveAfter) {
      extractedMin = parsePriceToken(aboveAfter[1], aboveAfter[2]);
      clean = clean.replace(aboveAfter[0], " ");
    }
  }

  return {
    cleanQuery: clean.replace(/\s+/g, " ").trim(),
    extractedMin,
    extractedMax,
    inferredSort,
  };
}

export function normalizeProduct(doc, colName = "") {
  const price = Number(doc.price) || 0;
  const originalPrice = Number(doc.originalPrice || doc.mrp) || price;
  const discount =
    doc.discount ??
    (originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0);
  const inferredBrand = colName.replace(/\s*products$/i, "").trim();

  return {
    ...doc,
    id: (doc._id || doc.id || "").toString(),
    name: doc.name || doc.title || "Product",
    brand:
      doc.brand ||
      (inferredBrand
        ? inferredBrand.charAt(0).toUpperCase() + inferredBrand.slice(1)
        : "ShopGenie"),
    category: doc.category || "General",
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    price,
    originalPrice,
    discount,
    rating: Number(doc.rating) || 4.5,
    inStock: doc.inStock !== false,
    image: doc.image || doc.img || "",
    colors: Array.isArray(doc.colors)
      ? doc.colors
      : doc.color
      ? [doc.color]
      : [],
    sizes: Array.isArray(doc.sizes) ? doc.sizes : [],
    gender: Array.isArray(doc.gender)
      ? doc.gender
      : doc.gender
      ? [doc.gender]
      : [],
  };
}

async function getProductCollections(db, brand) {
  const existing = (await db.listCollections().toArray())
    .map((c) => c.name)
    .filter(
      (name) =>
        !EXCLUDED_COLLECTIONS.has(name.toLowerCase()) &&
        !name.startsWith("system.")
    );

  if (!brand) return existing;

  const key = brand.toLowerCase().trim();
  const aliases = BRAND_COLLECTION_ALIASES[key] || [key, `${key} products`];
  const matched = existing.filter((col) => aliases.includes(col.toLowerCase()));
  return matched.length > 0 ? matched : existing;
}

// Fast 5-minute in-memory catalog cache with pre-computed search haystack
let catalogCache = { docs: [], expiresAt: 0 };
const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;

async function getCachedCatalog(db) {
  if (Date.now() < catalogCache.expiresAt && catalogCache.docs.length > 0) {
    return catalogCache.docs;
  }

  const collections = await getProductCollections(db);
  const docs = (
    await Promise.all(
      collections.map(async (colName) => {
        const raw = await db.collection(colName).find({}).toArray();
        return raw.map((d) => {
          const norm = normalizeProduct(d, colName);
          norm._haystack = `${norm.name} ${norm.brand} ${norm.category} ${norm.tags.join(" ")} ${norm.description || ""} ${norm.colors.join(" ")}`.toLowerCase();
          return norm;
        });
      })
    )
  ).flat();

  catalogCache = { docs, expiresAt: Date.now() + CATALOG_CACHE_TTL_MS };
  return docs;
}

/**
 * Full e-commerce search with multi-word matching, synonyms, fuzzy typo tolerance,
 * price extraction, filters, sorting, and pagination.
 */
export async function advancedSearch(params = {}) {
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database not connected");

  const rawQuery = (params.q ?? params.query ?? "").toString().trim();
  const { cleanQuery, extractedMin, extractedMax, inferredSort } = extractPriceFromQuery(rawQuery);
  const translatedQuery = normalizeHindiTerms(cleanQuery);

  const brand = params.brand;
  const category = params.category;
  const minPrice = params.minPrice !== undefined && params.minPrice !== "" ? Number(params.minPrice) : extractedMin;
  const maxPrice = params.maxPrice !== undefined && params.maxPrice !== "" ? Number(params.maxPrice) : extractedMax;
  const color = params.color;
  const size = params.size;
  const gender = params.gender;
  const rating = params.rating !== undefined && params.rating !== "" ? Number(params.rating) : undefined;
  const inStock = params.inStock === true || params.inStock === "true";
  const sortBy = params.sortBy || inferredSort || "relevance";
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const limit = Math.max(1, Math.min(parseInt(params.limit, 10) || 20, 48));

  const allDocs = await getCachedCatalog(db);

  const rawTerms = translatedQuery
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[.,!?।]/g, "").trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  const correctedTerms = rawTerms.map(fuzzyCorrectTerm);
  const didYouMean =
    correctedTerms.join(" ") !== rawTerms.join(" ")
      ? correctedTerms.join(" ")
      : null;

  const matchesBaseFilters = (p, respectPrice = true) => {
    if (brand) {
      const b = brand.toLowerCase().trim();
      const pBrand = (p.brand || "").toLowerCase();
      if (!pBrand.includes(b) && !(b === "hm" && (pBrand.includes("h&m") || pBrand.includes("handm")))) {
        return false;
      }
    }
    if (category && category !== "All Categories") {
      const c = category.toLowerCase();
      const hay = `${p.category} ${p.name} ${p.description || ""}`.toLowerCase();
      if (!hay.includes(c)) return false;
    }
    if (respectPrice && minPrice !== undefined && p.price < minPrice) return false;
    if (respectPrice && maxPrice !== undefined && p.price > maxPrice) return false;
    if (color) {
      const col = color.toLowerCase();
      const hay = `${p.colors.join(" ")} ${p.name}`.toLowerCase();
      if (!hay.includes(col)) return false;
    }
    if (size) {
      const sz = size.toLowerCase();
      if (p.sizes.length > 0 && !p.sizes.some((s) => s.toLowerCase() === sz)) return false;
    }
    if (gender) {
      const g = gender.toLowerCase();
      const hay = `${p.gender.join(" ")} ${p.name} ${p.category}`.toLowerCase();
      if (!hay.includes(g)) return false;
    }
    if (rating !== undefined && p.rating < rating) return false;
    if (inStock && !p.inStock) return false;
    return true;
  };

  let filtered = allDocs.filter((p) => {
    if (!matchesBaseFilters(p, true)) return false;
    if (correctedTerms.length > 0) {
      const hay = params.strictProductMatch
        ? `${p.name} ${p.brand} ${p.category} ${p.subCategory || ""} ${p.tags.join(" ")} ${p.colors.join(" ")}`.toLowerCase()
        : p._haystack || `${p.name} ${p.brand} ${p.category}`.toLowerCase();
      const allMatch = correctedTerms.every((term) => {
        const variants = expandSynonyms(term);
        return variants.some((v) => hay.includes(v));
      });
      if (!allMatch) return false;
    }
    return true;
  });

  let matchType = "exact";
  let priceRelaxed = false;

  // Tier 2: Similar products fallback only when NOT in strictProductMatch mode
  if (!params.strictProductMatch && filtered.length === 0 && (correctedTerms.length > 0 || maxPrice !== undefined || minPrice !== undefined)) {
    const scoreOverlap = (p) => {
      if (correctedTerms.length === 0) return 1;
      const hay = p._haystack || `${p.name} ${p.brand} ${p.category}`.toLowerCase();
      let hits = 0;
      for (const term of correctedTerms) {
        const variants = expandSynonyms(term);
        if (variants.some((v) => hay.includes(v))) hits += 1;
      }
      return hits;
    };

    // Pass 2a: Relaxed term overlap while still respecting price & brand filters
    let similarCandidates = allDocs
      .filter((p) => matchesBaseFilters(p, true))
      .map((p) => ({ product: p, hits: scoreOverlap(p) }))
      .filter((x) => x.hits > 0);

    // Pass 2b: If strict price left 0 matches, find closest priced items that match terms/brand
    if (similarCandidates.length === 0 && (maxPrice !== undefined || minPrice !== undefined) && (correctedTerms.length > 0 || brand || category)) {
      similarCandidates = allDocs
        .filter((p) => matchesBaseFilters(p, false))
        .map((p) => ({ product: p, hits: scoreOverlap(p) }))
        .filter((x) => x.hits > 0);
      if (similarCandidates.length > 0) {
        priceRelaxed = true;
      }
    }

    if (similarCandidates.length > 0) {
      matchType = "similar";
      similarCandidates.sort((a, b) => {
        if (b.hits !== a.hits) return b.hits - a.hits;
        if (priceRelaxed && maxPrice !== undefined) {
          return Math.abs(a.product.price - maxPrice) - Math.abs(b.product.price - maxPrice);
        }
        return b.product.rating - a.product.rating;
      });
      filtered = similarCandidates.map((x) => x.product);
    } else {
      matchType = "not_found";
    }
  } else if (filtered.length === 0) {
    matchType = "not_found";
  }

  const hasAnyEmbedding = matchType !== "not_found" && !params.skipEmbedding && allDocs.some((d) => Array.isArray(d.embedding));

  if (sortBy === "price_asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price_desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "newest") {
    filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else if (sortBy === "discount") {
    filtered.sort((a, b) => b.discount - a.discount);
  } else if (correctedTerms.length > 0 && filtered.length > 0 && matchType === "exact") {
    const fullPhrase = correctedTerms.join(" ");
    const queryEmbedding = hasAnyEmbedding ? await generateEmbedding(translatedQuery) : null;

    const scored = filtered.map((p) => {
      const nameLower = p.name.toLowerCase();
      const brandCatLower = `${p.brand} ${p.category}`.toLowerCase();
      const descLower = `${p.description || ""} ${p.tags.join(" ")}`.toLowerCase();

      let score = 0;
      if (nameLower === fullPhrase) score += 100;
      else if (nameLower.includes(fullPhrase)) score += 60;

      for (const term of correctedTerms) {
        for (const v of expandSynonyms(term)) {
          if (nameLower.includes(v)) score += 20;
          else if (brandCatLower.includes(v)) score += 12;
          else if (descLower.includes(v)) score += 5;
        }
      }

      if (queryEmbedding && Array.isArray(p.embedding)) {
        score += Math.max(0, cosineSimilarity(queryEmbedding, p.embedding)) * 25;
      }

      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
    filtered = scored.map((s) => s.product);
  }

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const start = (page - 1) * limit;
  const products = filtered
    .slice(start, start + limit)
    .map(({ embedding, _haystack, ...rest }) => rest);

  return {
    products,
    totalCount,
    page,
    limit,
    totalPages,
    matchType,
    priceRelaxed,
    didYouMean: totalCount === 0 ? didYouMean : null,
  };
}

/**
 * Strict search with matchType metadata for AI Help (shows ONLY matching products).
 */
export async function searchProductsWithMeta(filters = {}) {
  return await advancedSearch({
    ...filters,
    q: filters.query || filters.q || "",
    limit: filters.limit || 6,
    strictProductMatch: true,
  });
}

/**
 * Unified search wrapper used by AI Help (returns flat array of products).
 */
export async function searchProducts(filters = {}) {
  const { products } = await advancedSearch({
    ...filters,
    q: filters.query || filters.q || "",
    limit: filters.limit || 8,
  });
  return products;
}

/**
 * Fast autocomplete suggestions for GET /api/search/suggest?q=
 */
export async function getSearchSuggestions(q = "") {
  const clean = q.toString().trim();
  if (!clean) return { products: [], brands: [], categories: [] };

  const { products } = await advancedSearch({ q: clean, limit: 6, skipEmbedding: true });

  const allBrands = ["Nike", "Adidas", "H&M", "Levi's", "Zara", "Samsung", "Puma", "Sony"];
  const allCategories = ["Footwear", "Apparel", "Electronics", "Audio", "Wearables", "Accessories"];

  const lower = fuzzyCorrectTerm(clean.toLowerCase());
  const brands = allBrands.filter((b) => b.toLowerCase().includes(lower)).slice(0, 3);
  const categories = allCategories.filter((c) => c.toLowerCase().includes(lower)).slice(0, 3);

  return {
    products: products.slice(0, 5).map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      price: p.price,
      image: p.image,
      category: p.category,
    })),
    brands,
    categories,
  };
}

export async function getProductById(id) {
  const db = mongoose.connection.db;
  if (!db || !id) return null;

  const collections = await getProductCollections(db);
  const queries = [{ id: id.toString() }];
  if (ObjectId.isValid(id)) {
    queries.unshift({ _id: new ObjectId(id) });
  }

  for (const colName of collections) {
    const doc = await db.collection(colName).findOne({ $or: queries });
    if (doc) {
      const { embedding, ...rest } = normalizeProduct(doc, colName);
      return rest;
    }
  }
  return null;
}

export async function compareProducts(ids = []) {
  const validProducts = (
    await Promise.all(ids.slice(0, 4).map((id) => getProductById(id)))
  ).filter(Boolean);

  if (validProducts.length === 0) {
    return { products: [], attributes: [] };
  }

  return {
    products: validProducts,
    attributes: ["brand", "category", "price", "originalPrice", "discount", "rating", "inStock"],
  };
}

export async function buildBundle(budget = 10000, occasion = "casual") {
  const maxBudget = Number(budget) || 10000;
  const candidates = await searchProducts({
    query: occasion,
    maxPrice: maxBudget,
    sortBy: "rating",
    limit: 20,
  });

  const pool =
    candidates.length >= 2
      ? candidates
      : await searchProducts({ maxPrice: maxBudget, sortBy: "rating", limit: 20 });

  const bundle = [];
  const usedCategories = new Set();
  let total = 0;

  for (const item of pool) {
    if (bundle.length >= 3) break;
    if (total + item.price <= maxBudget && !usedCategories.has(item.category)) {
      bundle.push(item);
      usedCategories.add(item.category);
      total += item.price;
    }
  }

  return {
    occasion,
    budget: maxBudget,
    totalPrice: total,
    items: bundle,
  };
}

export async function getUserOrders(userId) {
  const db = mongoose.connection.db;
  if (!db || !userId) return [];
  return await db
    .collection("orders")
    .find({ userId: userId.toString() })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();
}

export async function trackOrder(orderId) {
  const db = mongoose.connection.db;
  if (!db || !orderId) return null;
  const queries = [{ orderId: orderId.toString() }];
  if (ObjectId.isValid(orderId)) {
    queries.push({ _id: new ObjectId(orderId) });
  }
  return await db.collection("orders").findOne({ $or: queries });
}
