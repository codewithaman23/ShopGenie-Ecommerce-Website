import express from "express";
import passport from "passport";
import {
  registerUser,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  googleAuthCallback,
  googleTokenAuth,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Brute-force protection: max 10 auth attempts per 15 minutes per IP
const authRateMap = new Map();
function authRateLimiter(req, res, next) {
  const ip = req.ip || req.headers["x-forwarded-for"] || "local";
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const attempts = (authRateMap.get(ip) || []).filter((t) => now - t < windowMs);

  if (attempts.length >= 10) {
    return res.status(429).json({
      success: false,
      message: "Too many authentication attempts. Please try again in 15 minutes.",
    });
  }

  attempts.push(now);
  authRateMap.set(ip, attempts);
  next();
}

// Traditional Email & Password Routes (rate-limited)
router.post("/register", authRateLimiter, registerUser);
router.post("/login", authRateLimiter, loginUser);
router.post("/logout", logoutUser);
router.post("/forgot-password", authRateLimiter, forgotPassword);
router.post("/reset-password", authRateLimiter, resetPassword);

// Google OAuth 2.0 Routes
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.CLIENT_URL || "http://localhost:5173"}?auth_error=google_failed`,
    session: false,
  }),
  googleAuthCallback
);

router.post("/google", googleTokenAuth);

// Protected User Route
router.get("/me", protect, getMe);

export default router;
