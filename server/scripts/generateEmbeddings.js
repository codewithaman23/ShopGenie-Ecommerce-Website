import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { generateEmbedding } from "../services/embeddingService.js";

const EXCLUDED = new Set(["users", "orders", "ai_analytics", "conversations", "user_preferences"]);

async function run() {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes("your_gemini")) {
    console.error("❌ Please set a valid GEMINI_API_KEY in server/.env first.");
    process.exit(1);
  }

  await connectDB();
  const db = mongoose.connection.db;

  const collections = (await db.listCollections().toArray())
    .map((c) => c.name)
    .filter((name) => !EXCLUDED.has(name.toLowerCase()) && !name.startsWith("system."));

  let updated = 0;
  let skipped = 0;

  for (const colName of collections) {
    const docs = await db.collection(colName).find({}).toArray();
    console.log(`📦 Processing ${colName} (${docs.length} products)...`);

    for (const doc of docs) {
      if (Array.isArray(doc.embedding) && doc.embedding.length > 0) {
        skipped++;
        continue;
      }

      const text = [
        doc.name || doc.title || "",
        doc.brand || colName.replace(/\s*products$/i, ""),
        doc.category || "",
        doc.description || "",
      ]
        .filter(Boolean)
        .join(" | ");

      const embedding = await generateEmbedding(text);
      if (embedding) {
        await db
          .collection(colName)
          .updateOne({ _id: doc._id }, { $set: { embedding } });
        updated++;
      }

      // Small delay to respect free-tier rate limits
      await new Promise((r) => setTimeout(r, 80));
    }
  }

  console.log(`✅ Done! Generated embeddings for ${updated} products (${skipped} already had embeddings).`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("❌ Embedding script failed:", err);
  process.exit(1);
});
