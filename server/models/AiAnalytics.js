import mongoose from "mongoose";

const aiAnalyticsSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["search", "click", "add_to_cart", "purchase"],
      required: true,
      index: true,
    },
    query: { type: String, default: "", trim: true },
    productId: { type: String, default: "" },
    userId: { type: String, default: "" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    collection: "ai_analytics",
  }
);

const AiAnalytics = mongoose.model("AiAnalytics", aiAnalyticsSchema);
export default AiAnalytics;
