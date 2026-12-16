import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import passport from "passport";
import connectDB from "./config/db.js";
import { configurePassport } from "./config/passport.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userStateRoutes from "./routes/userStateRoutes.js";

// 1. Load environment variables from .env
dotenv.config();

// 2. Connect to MongoDB database
connectDB();

// 3. Initialize Passport configuration
configurePassport();

// 4. Initialize Express application
const app = express();
app.set("trust proxy", 1);

// 5. Middlewares
// CORS allows React frontend to communicate with this backend
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
      process.env.CLIENT_URL,
    ].filter(Boolean),
    credentials: true,
  })
);

// Body parser (10mb limit supports AI visual search image uploads)
app.use(express.json({ limit: "10mb" }));

// Initialize Passport middleware
app.use(passport.initialize());

// 6. Mount API Routes
app.use("/api/auth", authRoutes);
app.use("/auth", authRoutes); // Allows /auth/google and /auth/google/callback as standard OAuth paths
app.use("/api/products", productRoutes); // MongoDB brand collections: /api/products/nike, /api/products/adidas, etc.
app.use("/api/ai", aiRoutes);             // Advanced AI Shopping Agent: /api/ai/chat, /api/ai/search
app.use("/api/search", searchRoutes);     // E-commerce search & autocomplete: /api/search, /api/search/suggest
app.use("/api/orders", orderRoutes);      // MongoDB orders: POST /api/orders, GET /api/orders/my
app.use("/api/user", userStateRoutes);    // MongoDB cart & wishlist: GET/PUT /api/user/state

// 7. Root & health check routes (used by Render)
app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "ShopGenie Backend API",
    health: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Shop Genie Backend API is online and ready! 🚀",
    timestamp: new Date().toISOString(),
  });
});

// 8. Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error("❌ Unhandled Application Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: process.env.NODE_ENV !== "production" ? err.message : undefined,
  });
});

// 9. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(
    `🚀 Shop Genie Server is running on http://localhost:${PORT} in ${
      process.env.NODE_ENV || "development"
    } mode`
  );
});

export default app;
