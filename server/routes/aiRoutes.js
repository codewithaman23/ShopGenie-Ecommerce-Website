import express from "express";
import { runShoppingAgent } from "../services/aiAgentService.js";
import { searchProducts } from "../services/productSearchService.js";
import AiAnalytics from "../models/AiAnalytics.js";
import {
  getConversationHistory,
  appendConversationTurn,
  updatePreferencesFromSignal,
  extractAndSavePreferencesFromMessage,
  getRecommendationsForUser,
} from "../services/personalizationService.js";

const router = express.Router();

// Simple sliding-window rate limiter (max 30 requests / minute per IP)
const rateMap = new Map();
function aiRateLimiter(req, res, next) {
  const ip = req.ip || req.headers["x-forwarded-for"] || "local";
  const now = Date.now();
  const windowMs = 60 * 1000;
  const timestamps = (rateMap.get(ip) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= 30) {
    return res.status(429).json({
      success: false,
      message: "Too many AI requests. Please wait a minute and try again.",
    });
  }

  timestamps.push(now);
  rateMap.set(ip, timestamps);
  next();
}

function logAnalyticsEvent(eventType, { query = "", productId = "", userId = "", metadata = {} } = {}) {
  AiAnalytics.create({
    eventType,
    query: query.toString().slice(0, 200),
    productId: productId.toString(),
    userId: (userId || "").toString(),
    metadata,
  }).catch(() => {});
}

/**
 * @route   POST /api/ai/chat
 * @desc    Advanced AI Shopping Agent with conversation memory & personalization
 */
router.post("/chat", aiRateLimiter, async (req, res) => {
  try {
    const { message, history, userId = null, language = "en-IN" } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message.",
      });
    }

    const cleanMessage = message.trim();
    logAnalyticsEvent("search", { query: cleanMessage, userId });
    const savedHistory =
      Array.isArray(history) && history.length > 0
        ? history.slice(-8)
        : await getConversationHistory(userId);

    const result = await runShoppingAgent({
      message: cleanMessage,
      history: savedHistory,
      userId,
      language,
    });

    // Persist conversation turn & learn preferences asynchronously
    if (userId) {
      appendConversationTurn(userId, cleanMessage, result.message).catch(() => {});
      extractAndSavePreferencesFromMessage(userId, cleanMessage).catch(() => {});
    }

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("❌ AI Chat Error:", error);
    res.status(500).json({
      success: false,
      message: "AI Shopping Agent encountered an error.",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/ai/search
 * @desc    Direct unified filter search endpoint
 */
router.get("/search", async (req, res) => {
  try {
    const products = await searchProducts(req.query);
    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unified search failed.",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/ai/history?userId=...
 * @desc    Returns last 10 conversation messages for the user
 */
router.get("/history", async (req, res) => {
  try {
    const messages = await getConversationHistory(req.query.userId);
    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/ai/preferences/track
 * @desc    Updates user preferences from product clicks, cart adds, or orders
 */
router.post("/preferences/track", async (req, res) => {
  try {
    const { userId, brand, size, price, gender } = req.body;
    const pref = await updatePreferencesFromSignal(userId, {
      brand,
      size,
      price,
      gender,
    });
    res.status(200).json({ success: true, preferences: pref });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/ai/recommendations?userId=...
 * @desc    Returns "Recommended for you" products based on past orders & preferences
 */
router.get("/recommendations", async (req, res) => {
  try {
    const data = await getRecommendationsForUser(req.query.userId);
    res.status(200).json({ success: true, ...data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/ai/chat/stream
 * @desc    SSE streaming endpoint for typing animation
 */
router.post("/chat/stream", aiRateLimiter, async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const { message, history, userId = null, language = "en-IN" } = req.body;
    if (!message || typeof message !== "string" || !message.trim()) {
      res.write(`data: ${JSON.stringify({ type: "error", message: "Message is required" })}\n\n`);
      return res.end();
    }

    const cleanMessage = message.trim();
    logAnalyticsEvent("search", { query: cleanMessage, userId });
    const savedHistory =
      Array.isArray(history) && history.length > 0
        ? history.slice(-8)
        : await getConversationHistory(userId);

    const result = await runShoppingAgent({
      message: cleanMessage,
      history: savedHistory,
      userId,
      language,
    });

    if (userId) {
      appendConversationTurn(userId, cleanMessage, result.message).catch(() => {});
      extractAndSavePreferencesFromMessage(userId, cleanMessage).catch(() => {});
    }

    // Stream message rapidly in 3-word batches for crisp typing animation without artificial lag
    const words = (result.message || "").split(" ");
    for (let i = 0; i < words.length; i += 3) {
      const slice = words.slice(i, i + 3).join(" ");
      const chunk = (i === 0 ? "" : " ") + slice;
      res.write(`data: ${JSON.stringify({ type: "chunk", text: chunk })}\n\n`);
      if (i + 3 < words.length) {
        await new Promise((r) => setTimeout(r, 8));
      }
    }

    res.write(
      `data: ${JSON.stringify({
        type: "done",
        matchType: result.matchType || "exact",
        products: result.products || [],
        comparison: result.comparison || {},
        actions: result.actions || [],
        followUpQuestions: result.followUpQuestions || [],
      })}\n\n`
    );
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: "error", message: error.message })}\n\n`);
    res.end();
  }
});

/**
 * @route   POST /api/ai/vision
 * @desc    Image upload -> Gemini Vision describes item -> searches similar MongoDB products
 */
router.post("/vision", async (req, res) => {
  try {
    const {
      imageBase64,
      mimeType = "image/jpeg",
      language = "en-IN",
      prompt = "Describe this fashion or tech product in 4-6 English search keywords.",
    } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ success: false, message: "Image data is required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    let searchKeywords = "sneakers shoes";

    if (apiKey && !apiKey.includes("your_gemini")) {
      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");
      const visionRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(7000),
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inlineData: { mimeType, data: cleanBase64 } },
                ],
              },
            ],
            generationConfig: { thinkingConfig: { thinkingBudget: 0 }, maxOutputTokens: 60 },
          }),
        }
      );

      if (visionRes.ok) {
        const visionData = await visionRes.json();
        const desc = visionData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (desc) searchKeywords = desc.trim();
      }
    }

    const products = await searchProducts({ query: searchKeywords, limit: 4 });
    const isHi = language === "hi-IN";
    res.status(200).json({
      success: true,
      description: searchKeywords,
      message:
        products.length > 0
          ? isHi
            ? `आपकी फोटो (${searchKeywords}) से मिलते-जुलते ${products.length} प्रोडक्ट मिले हैं:`
            : `I found ${products.length} products matching your uploaded image (${searchKeywords}).`
          : isHi
            ? `प्रोडक्ट नहीं मिला (Product was not found) — "${searchKeywords}" से मिलता-जुलता कोई प्रोडक्ट नहीं मिला।`
            : `Product was not found matching "${searchKeywords}".`,
      products,
      followUpQuestions: isHi
        ? ["सस्ते दिखाओ", "तुलना करें", "केवल Nike दिखाओ"]
        : ["Show cheaper", "Compare these", "Only Nike"],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/ai/analytics/log
 * @desc    Logs AI interaction events (search, click, add_to_cart, purchase)
 */
router.post("/analytics/log", async (req, res) => {
  try {
    const { eventType, query = "", productId = "", userId = "", metadata = {} } = req.body;
    if (!["search", "click", "add_to_cart", "purchase"].includes(eventType)) {
      return res.status(400).json({ success: false, message: "Invalid eventType." });
    }
    await AiAnalytics.create({ eventType, query, productId, userId, metadata });
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/ai/analytics/summary
 * @desc    Simple admin summary of top AI queries and conversion rate
 */
router.get("/analytics/summary", async (req, res) => {
  try {
    const [counts, topQueries] = await Promise.all([
      AiAnalytics.aggregate([
        { $group: { _id: "$eventType", count: { $sum: 1 } } },
      ]),
      AiAnalytics.aggregate([
        { $match: { eventType: "search", query: { $ne: "" } } },
        { $group: { _id: "$query", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const map = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    const totalSearches = map.search || 0;
    const totalClicks = map.click || 0;
    const totalAddToCart = map.add_to_cart || 0;
    const totalPurchases = map.purchase || 0;
    const conversionRate =
      totalSearches > 0
        ? Number(((totalAddToCart / totalSearches) * 100).toFixed(1))
        : 0;

    res.status(200).json({
      success: true,
      totalSearches,
      totalClicks,
      totalAddToCart,
      totalPurchases,
      conversionRate,
      topQueries: topQueries.map((q) => ({ query: q._id, count: q.count })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
