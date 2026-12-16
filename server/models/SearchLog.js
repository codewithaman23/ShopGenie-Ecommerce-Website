import mongoose from "mongoose";

const searchLogSchema = new mongoose.Schema(
  {
    query: { type: String, default: "", trim: true, index: true },
    resultCount: { type: Number, default: 0 },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    collection: "search_logs",
  }
);

const SearchLog = mongoose.model("SearchLog", searchLogSchema);
export default SearchLog;
