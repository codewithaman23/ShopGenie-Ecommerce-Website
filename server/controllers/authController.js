import jwt from "jsonwebtoken";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { formatLocalTimeIST } from "../utils/timeUtils.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Sets an HttpOnly authentication cookie to protect JWTs from XSS.
 */
function setAuthCookie(res, token, keepLoggedIn = false) {
  const maxAge = (keepLoggedIn ? 30 : 1) * 24 * 60 * 60 * 1000;
  res.cookie("shopgenie_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
  });
}

/**
 * Helper: Generates a JSON Web Token (JWT)
 * @param {string} userId - User's MongoDB _id
 * @param {boolean} keepLoggedIn - 30-day expiry if true, 1-day if false
 */
export const generateToken = (userId, keepLoggedIn = false) => {
  const expiresIn = keepLoggedIn ? "30d" : "1d";
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || "shopgenie_default_secret_key",
    { expiresIn }
  );
};

// =========================================================================
// 1. TRADITIONAL EMAIL & PASSWORD FLOW
// =========================================================================

/**
 * @desc    Sign Up / Register a new user with Email & Password
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide full name, email, and password.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email address.",
      });
    }

    // 3. Create new user with authProvider: 'local'
    // Password will be automatically hashed with 12 salt rounds via User model pre-save hook
    const now = new Date();
    const localTime = formatLocalTimeIST(now);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      authProvider: "local",
      lastLoginAt: now,
      lastLoginLocal: localTime,
      createdAtLocal: localTime,
      loginCount: 1,
      lastLoginMethod: "local",
      loginHistory: [{ method: "local-signup", timeLocal: localTime, timeUTC: now }],
    });

    // 4. Generate JWT & set HttpOnly cookie
    const token = generateToken(user._id, false);
    setAuthCookie(res, token, false);

    // 5. Send response
    res.status(201).json({
      success: true,
      message: "Account created successfully! Welcome to Shop Genie.",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
        avatar: user.avatar,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ Register error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration. Please try again.",
      error: error.message,
    });
  }
};

/**
 * @desc    Login user with Email & Password
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password, keepMeLoggedIn } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 2. Look up user by email
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 3. Check if user registered via Google only (no password set)
    if (!user.password || user.authProvider === "google") {
      return res.status(400).json({
        success: false,
        message:
          "This account was created using Google. Please click 'Sign in with Google' to log in.",
      });
    }

    // 4. Compare plaintext password with stored bcrypt hash
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 5. Atomically update login tracking & history in MongoDB 'users' collection
    const now = new Date();
    const localTime = formatLocalTimeIST(now);
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          lastLoginAt: now,
          lastLoginLocal: localTime,
          lastLoginMethod: "local",
          ...(user.createdAtLocal ? {} : { createdAtLocal: formatLocalTimeIST(user.createdAt || now) }),
        },
        $inc: { loginCount: 1 },
        $push: {
          loginHistory: {
            $each: [{ method: "local", timeLocal: localTime, timeUTC: now }],
            $position: 0,
            $slice: 10,
          },
        },
      },
      { new: true }
    );

    // 6. Generate JWT token & set HttpOnly cookie
    const isKeep = Boolean(keepMeLoggedIn);
    const token = generateToken(user._id, isKeep);
    setAuthCookie(res, token, isKeep);

    res.status(200).json({
      success: true,
      message: "Logged in successfully!",
      token,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        authProvider: updatedUser.authProvider,
        avatar: updatedUser.avatar,
        role: updatedUser.role,
        lastLoginAt: updatedUser.lastLoginAt,
        lastLoginLocal: updatedUser.lastLoginLocal,
        loginCount: updatedUser.loginCount,
        createdAt: updatedUser.createdAt,
      },
      expiresIn: isKeep ? "30 days" : "1 day",
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login. Please try again.",
      error: error.message,
    });
  }
};

// =========================================================================
// 2. GOOGLE OAUTH FLOW
// =========================================================================

/**
 * @desc    Handle Google Passport Callback (OAuth 2.0 Browser Redirect)
 * @route   GET /auth/google/callback
 * @access  Public
 */
export const googleAuthCallback = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.redirect(
        `${process.env.CLIENT_URL || "http://localhost:5173"}?auth_error=google_failed`
      );
    }

    // Generate JWT token
    const token = generateToken(user._id, true);

    // Redirect to frontend with token
    const redirectUrl = `${
      process.env.CLIENT_URL || "http://localhost:5173"
    }?token=${token}&userId=${user._id}&name=${encodeURIComponent(
      user.name
    )}&email=${encodeURIComponent(user.email || "")}`;

    res.redirect(redirectUrl);
  } catch (error) {
    console.error("❌ Google Callback Error:", error);
    res.redirect(
      `${process.env.CLIENT_URL || "http://localhost:5173"}?auth_error=server_error`
    );
  }
};

/**
 * @desc    Google One-Tap / SPA Token Verification
 * @route   POST /api/auth/google
 * @access  Public
 */
export const googleTokenAuth = async (req, res) => {
  try {
    const { credential, keepMeLoggedIn } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential token is required.",
      });
    }

    // Verify token with Google API
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (err) {
      console.warn("⚠️ Google ID token direct verification error:", err.message);
      // Optional fallback decode for local testing/development
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Google credential token.",
        error: err.message,
      });
    }

    const { sub: googleId, email, name, picture: avatar } = payload;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      let isModified = false;

      // Link googleId if not already present
      if (!user.googleId) {
        user.googleId = googleId;
        isModified = true;
      }

      // Upgrade authProvider to 'both' if was 'local'
      if (user.authProvider === "local") {
        user.authProvider = "both";
        isModified = true;
      }

      const now = new Date();
      const localTime = formatLocalTimeIST(now);
      user = await User.findByIdAndUpdate(
        user._id,
        {
          $set: {
            googleId: user.googleId || googleId,
            authProvider: user.authProvider === "local" ? "both" : user.authProvider,
            avatar: user.avatar || avatar || "",
            lastLoginAt: now,
            lastLoginLocal: localTime,
            lastLoginMethod: "google",
            ...(user.createdAtLocal ? {} : { createdAtLocal: formatLocalTimeIST(user.createdAt || now) }),
          },
          $inc: { loginCount: 1 },
          $push: {
            loginHistory: {
              $each: [{ method: "google", timeLocal: localTime, timeUTC: now }],
              $position: 0,
              $slice: 10,
            },
          },
        },
        { new: true }
      );
    } else {
      // Auto-create new user with authProvider: 'google'
      const now = new Date();
      const localTime = formatLocalTimeIST(now);
      user = await User.create({
        name: name || "Google User",
        email: normalizedEmail,
        googleId,
        authProvider: "google",
        avatar: avatar || "",
        password: null,
        lastLoginAt: now,
        lastLoginLocal: localTime,
        createdAtLocal: localTime,
        loginCount: 1,
        lastLoginMethod: "google",
        loginHistory: [{ method: "google", timeLocal: localTime, timeUTC: now }],
      });
    }

    const isKeep = Boolean(keepMeLoggedIn);
    const token = generateToken(user._id, isKeep);

    res.status(200).json({
      success: true,
      message: "Google authentication successful!",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
        avatar: user.avatar,
        role: user.role,
        createdAt: user.createdAt,
      },
      expiresIn: isKeep ? "30 days" : "1 day",
    });
  } catch (error) {
    console.error("❌ Google Token Auth error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during Google authentication.",
      error: error.message,
    });
  }
};

/**
 * @desc    Get Current Authenticated User Profile
 * @route   GET /api/auth/me
 * @access  Private (Requires Bearer token)
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching user profile.",
      error: error.message,
    });
  }
};

/**
 * @desc    Logout user and clear HttpOnly cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logoutUser = (req, res) => {
  res.clearCookie("shopgenie_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

/**
 * @desc    Request password reset token (15-min expiry)
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists for that email, a reset code has been generated.",
      });
    }

    if (user.authProvider === "google" && !user.password) {
      return res.status(400).json({
        success: false,
        message: "This account uses Google Sign-In. Please log in with Google.",
      });
    }

    const rawToken = crypto.randomBytes(4).toString("hex").toUpperCase(); // 8-char reset code
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    console.log(`\n🔑 [Password Reset] Email: ${user.email} | Code: ${rawToken} (valid 15m)\n`);

    res.status(200).json({
      success: true,
      message: "Password reset code generated (valid for 15 minutes).",
      devResetCode: process.env.NODE_ENV !== "production" ? rawToken : undefined,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Reset password using 8-char reset code
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    if (!email || !resetCode || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Provide email, reset code, and a new password (min 6 characters).",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetCode.trim().toUpperCase())
      .digest("hex");

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset code.",
      });
    }

    user.password = newPassword;
    if (user.authProvider === "google") user.authProvider = "both";
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully! You can now log in.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
