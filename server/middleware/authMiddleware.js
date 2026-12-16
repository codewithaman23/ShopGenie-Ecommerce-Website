import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Protect Routes Middleware
 * Validates the JWT Bearer Token in Authorization header
 */
function extractCookieToken(cookieHeader = "") {
  const match = cookieHeader.match(/(?:^|;\s*)shopgenie_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.headers.cookie) {
    token = extractCookieToken(req.headers.cookie);
  }

  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "shopgenie_default_secret_key"
      );

      // Attach user to request object (excluding password)
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found or account has been deactivated.",
        });
      }

      return next();
    } catch (error) {
      console.error("❌ JWT Verification Error:", error.message);
      return res.status(401).json({
        success: false,
        message: "Not authorized. Invalid or expired authentication token.",
        error: error.message,
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. No Bearer token provided in request headers.",
    });
  }
};

/**
 * Optional Admin Authorization Middleware
 */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: "Forbidden. Admin privileges required.",
    });
  }
};
