import express from "express";
import {
  advancedSearch,
  getSearchSuggestions,
} from "../services/productSearchService.js";
import SearchLog from "../models/SearchLog.js";

const router = express.Router();

// 60-second in-memory cache for repeated search queries
const searchCache = new Map();
const SEARCH_CACHE_TTL_MS = 60 * 1000;

/**
 * @route   GET /api/search
 * @desc    Full e-commerce search across all brand collections with filters, sorting & pagination
 */
router.get("/", async (req, res) => {
  try {
    const cacheKey = JSON.stringify(req.query);
    const cached = searchCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return res.status(200).json({ ...cached.payload, cached: true });
    }

    const result = await advancedSearch(req.query);
    const payload = { success: true, ...result };

    searchCache.set(cacheKey, {
      payload,
      expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
    });

    // Log search & result count in search_logs collection
    const q = (req.query.q || req.query.query || "").toString().trim();
    if (q) {
      SearchLog.create({
        query: q,
        resultCount: result.totalCount,
        filters: req.query,
      }).catch(() => {});
    }

    res.status(200).json(payload);
  } catch (error) {
    console.error("❌ Search error:", error);
    res.status(500).json({
      success: false,
      message: "Search failed. Please try again.",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/search/suggest?q=
 * @desc    Fast autocomplete suggestions (products, brands, categories)
 */
router.get("/suggest", async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();
    const suggestions = await getSearchSuggestions(q);
    res.status(200).json({ success: true, ...suggestions });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Autocomplete failed.",
      error: error.message,
    });
  }
});

export default router;
