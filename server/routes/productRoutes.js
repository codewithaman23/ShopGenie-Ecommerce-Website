import express from "express";
import mongoose from "mongoose";

const router = express.Router();

const EXCLUDED_COLLECTIONS = new Set([
  "users",
  "orders",
  "ai_analytics",
  "conversations",
  "user_preferences",
  "search_logs",
]);

let unifiedProductsCache = { data: null, expiresAt: 0 };
const CACHE_TTL_MS = 60 * 1000;

function extractImageUrl(doc) {
  if (!doc) return "";
  const direct = doc.image || doc.img || doc.imageUrl || doc.thumbnail || "";
  if (direct) return String(direct).trim();
  if (Array.isArray(doc.images) && doc.images.length > 0) {
    const first = doc.images[0];
    return typeof first === "string" ? first.trim() : String(first?.url || "").trim();
  }
  return "";
}

// Map frontend brandId -> possible MongoDB collection names (case-insensitive)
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

/**
 * Finds the actual MongoDB collection name for a given brandId (case-insensitive).
 */
async function resolveCollectionName(db, brandId) {
  const key = brandId.toLowerCase().trim();
  const aliases = BRAND_COLLECTION_ALIASES[key] || [key, `${key} products`];
  const existing = (await db.listCollections().toArray()).map((c) => c.name);

  // Exact or alias match (case-insensitive)
  const match = existing.find((col) => aliases.includes(col.toLowerCase()));
  return match || key;
}

/**
 * @route   GET /api/products
 * @desc    Fetch all products across all brand collections (or filter by ?brand=nike)
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({
        success: false,
        message: "Database not connected yet.",
      });
    }

    const { brand, search, limit } = req.query;
    const maxLimit = limit ? parseInt(limit, 10) : 0;

    if (brand) {
      const colName = await resolveCollectionName(db, brand);
      let query = {};
      if (search) {
        query = {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { title: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
          ],
        };
      }

      const cursor = db.collection(colName).find(query, { projection: { embedding: 0 } });
      if (maxLimit > 0) cursor.limit(maxLimit);
      const rawProducts = await cursor.toArray();
      const products = rawProducts.map((doc) => ({
        ...doc,
        image: extractImageUrl(doc),
      }));

      return res.status(200).json({
        success: true,
        brand: colName,
        count: products.length,
        products,
      });
    }

    // Use fast 60s cache when fetching unified catalog without filters
    let allProducts;
    if (!search && Date.now() < unifiedProductsCache.expiresAt && Array.isArray(unifiedProductsCache.data)) {
      allProducts = unifiedProductsCache.data;
    } else {
      // Fetch only from product collections (exclude non-product & system collections)
      const existingCollections = (await db.listCollections().toArray())
        .map((c) => c.name)
        .filter(
          (name) =>
            !EXCLUDED_COLLECTIONS.has(name.toLowerCase()) &&
            !name.startsWith("system.")
        );

      const results = await Promise.all(
        existingCollections.map(async (colName) => {
          const docs = await db
            .collection(colName)
            .find({}, { projection: { embedding: 0 } })
            .toArray();
          const inferredBrand = colName.replace(/\s*products$/i, "").trim();
          return docs
            .map((doc) => {
              const image = extractImageUrl(doc);
              return {
                ...doc,
                image,
                brand:
                  doc.brand ||
                  inferredBrand.charAt(0).toUpperCase() + inferredBrand.slice(1),
              };
            })
            .filter((doc) => (doc.name || doc.title) && doc.image);
        })
      );

      allProducts = results.flat();
      if (!search) {
        unifiedProductsCache = {
          data: allProducts,
          expiresAt: Date.now() + CACHE_TTL_MS,
        };
      }
    }

    if (search) {
      const q = search.toLowerCase();
      allProducts = allProducts.filter(
        (p) =>
          (p.name || p.title || "").toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }

    if (maxLimit > 0) {
      allProducts = allProducts.slice(0, maxLimit);
    }

    res.set("Cache-Control", "public, max-age=60");
    res.status(200).json({
      success: true,
      count: allProducts.length,
      products: allProducts,
    });
  } catch (error) {
    console.error("❌ Fetch products error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products from MongoDB.",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/products/:brand
 * @desc    Fetch products from a specific brand collection (e.g. /api/products/nike, /api/products/hm)
 * @access  Public
 */
router.get("/:brand", async (req, res) => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({
        success: false,
        message: "Database not connected yet.",
      });
    }

    const colName = await resolveCollectionName(db, req.params.brand);
    const rawProducts = await db
      .collection(colName)
      .find({}, { projection: { embedding: 0 } })
      .toArray();
    const products = rawProducts.map((doc) => ({
      ...doc,
      image: extractImageUrl(doc),
    }));

    res.set("Cache-Control", "public, max-age=60");
    res.status(200).json({
      success: true,
      brand: colName,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(`❌ Fetch ${req.params.brand} products error:`, error);
    res.status(500).json({
      success: false,
      message: `Failed to fetch ${req.params.brand} products.`,
      error: error.message,
    });
  }
});

export default router;
