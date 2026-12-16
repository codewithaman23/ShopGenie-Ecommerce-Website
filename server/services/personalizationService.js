import Conversation from "../models/Conversation.js";
import UserPreference from "../models/UserPreference.js";
import { searchProducts, getUserOrders } from "./productSearchService.js";

const KNOWN_BRANDS = ["nike", "adidas", "hm", "levis", "zara", "samsung", "puma", "sony"];

/**
 * Loads the last 10 messages for a user.
 */
export async function getConversationHistory(userId) {
  if (!userId) return [];
  const doc = await Conversation.findOne({ userId: userId.toString() }).lean();
  return doc?.messages?.slice(-10) || [];
}

/**
 * Appends a user + assistant turn and keeps only the last 10 messages.
 */
export async function appendConversationTurn(userId, userText, assistantText) {
  if (!userId) return;
  const uid = userId.toString();
  const doc = await Conversation.findOne({ userId: uid });

  const newEntries = [
    { sender: "user", text: userText, timestamp: new Date() },
    { sender: "assistant", text: assistantText, timestamp: new Date() },
  ];

  if (!doc) {
    await Conversation.create({ userId: uid, messages: newEntries });
  } else {
    doc.messages = [...doc.messages, ...newEntries].slice(-10);
    await doc.save();
  }
}

/**
 * Fetches or initializes user preferences.
 */
export async function getUserPreferences(userId) {
  if (!userId) return null;
  return await UserPreference.findOne({ userId: userId.toString() }).lean();
}

/**
 * Updates user preferences from clicks, orders, or explicit signals.
 */
export async function updatePreferencesFromSignal(userId, signal = {}) {
  if (!userId) return null;
  const uid = userId.toString();
  let pref = await UserPreference.findOne({ userId: uid });
  if (!pref) {
    pref = new UserPreference({ userId: uid });
  }

  if (signal.brand) {
    const b = signal.brand.toLowerCase().trim();
    const list = pref.favoriteBrands.filter((x) => x !== b);
    list.unshift(b);
    pref.favoriteBrands = list.slice(0, 5);
  }
  if (signal.size) {
    pref.usualSize = signal.size.toString().trim();
  }
  if (signal.price && Number(signal.price) > 0) {
    const p = Number(signal.price);
    pref.budgetMax = Math.max(pref.budgetMax || 0, Math.round(p * 1.25));
  }
  if (signal.gender) {
    pref.gender = signal.gender.toString().trim();
  }

  await pref.save();
  return pref;
}

/**
 * Extracts brand/budget/gender hints from a chat message and updates preferences.
 */
export async function extractAndSavePreferencesFromMessage(userId, message = "") {
  if (!userId || !message) return;
  const lower = message.toLowerCase();
  const signal = {};

  for (const b of KNOWN_BRANDS) {
    if (lower.includes(b)) {
      signal.brand = b;
      break;
    }
  }
  const budgetMatch = lower.match(/(?:under|below|budget)\s*₹?\s*(\d[\d,]*)/i);
  if (budgetMatch) {
    signal.price = Number(budgetMatch[1].replace(/,/g, ""));
  }
  if (/\b(men|mens|men's)\b/.test(lower)) signal.gender = "Men";
  else if (/\b(women|womens|women's)\b/.test(lower)) signal.gender = "Women";

  if (Object.keys(signal).length > 0) {
    await updatePreferencesFromSignal(userId, signal);
  }
}

/**
 * Returns personalized "Recommended for you" products based on past orders & preferences.
 */
export async function getRecommendationsForUser(userId) {
  const pref = userId ? await getUserPreferences(userId) : null;
  const orders = userId ? await getUserOrders(userId) : [];

  const favoriteBrand =
    pref?.favoriteBrands?.[0] ||
    orders?.[0]?.items?.[0]?.brand ||
    undefined;

  const maxPrice = pref?.budgetMax || undefined;
  const gender = pref?.gender || undefined;

  let recs = await searchProducts({
    brand: favoriteBrand,
    maxPrice,
    gender,
    sortBy: "rating",
    limit: 4,
  });

  if (recs.length < 4) {
    recs = await searchProducts({ sortBy: "rating", limit: 4 });
  }

  return {
    preferences: pref,
    products: recs,
  };
}
