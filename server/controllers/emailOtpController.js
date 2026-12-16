import crypto from "crypto";
import { sendOtpEmail } from "../services/emailService.js";

/**
 * In-memory storage for Email OTPs
 * Key: email (string, lowercase)
 * Value: {
 *   otp: string,
 *   expiresAt: number (timestamp in ms),
 *   lastSentAt: number (timestamp in ms for rate limiting),
 *   attempts: number (failed verification attempts count)
 * }
 */
const otpStorage = new Map();

// Helper: Clean up expired OTPs periodically to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [email, data] of otpStorage.entries()) {
    if (now > data.expiresAt) {
      otpStorage.delete(email);
    }
  }
}, 60 * 1000); // Runs once every minute

/**
 * Utility: Generates a cryptographically secure 6-digit numeric OTP
 * @returns {string} 6-digit OTP (e.g. "592814")
 */
export const generateSecureOTP = () => {
  // crypto.randomInt ensures uniform distribution and non-predictable generation
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * @desc    Generate and send 6-digit OTP to user's email
 * @route   POST /api/send-otp or POST /api/auth/send-email-otp
 * @access  Public
 */
export const sendEmailOTP = async (req, res) => {
  try {
    const { email } = req.body;

    // 1. Validate email presence & format
    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email format (e.g., user@example.com).",
      });
    }

    // 2. Rate-Limiting: Check if an OTP was sent very recently (60-second cooldown)
    const existing = otpStorage.get(normalizedEmail);
    const now = Date.now();
    const COOLDOWN_MS = 60 * 1000; // 60 seconds

    if (existing && now - existing.lastSentAt < COOLDOWN_MS) {
      const remainingSeconds = Math.ceil(
        (COOLDOWN_MS - (now - existing.lastSentAt)) / 1000
      );
      return res.status(429).json({
        success: false,
        message: `Please wait ${remainingSeconds} seconds before requesting a new OTP.`,
        retryAfter: remainingSeconds,
      });
    }

    // 3. Generate 6-digit OTP and set 5-minute expiry
    const otp = generateSecureOTP();
    const EXPIRY_DURATION_MS = 5 * 60 * 1000; // 5 minutes
    const expiresAt = now + EXPIRY_DURATION_MS;

    // 4. Store in memory map
    otpStorage.set(normalizedEmail, {
      otp,
      expiresAt,
      lastSentAt: now,
      attempts: 0,
    });

    // 5. Send Email via Nodemailer Gmail SMTP
    try {
      const emailResult = await sendOtpEmail(normalizedEmail, otp);

      return res.status(200).json({
        success: true,
        message: emailResult.delivered
          ? `A 6-digit verification code has been sent to ${normalizedEmail}.`
          : `OTP generated for ${normalizedEmail}. (Local development mode active)`,
        email: normalizedEmail,
        expiresIn: "5 minutes",
        // In local development, you may inspect the OTP in terminal or here
        devOtp: process.env.NODE_ENV !== "production" ? otp : undefined,
      });
    } catch (mailError) {
      // If email delivery fails, remove the stored OTP so user isn't stuck
      otpStorage.delete(normalizedEmail);
      console.error("❌ [Email Service Error]:", mailError);

      return res.status(500).json({
        success: false,
        message:
          "Failed to send email. Please check your Gmail SMTP credentials or internet connection.",
        error: process.env.NODE_ENV !== "production" ? mailError.message : undefined,
      });
    }
  } catch (error) {
    console.error("❌ [sendEmailOTP Controller Error]:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while sending the OTP.",
      error: error.message,
    });
  }
};

/**
 * @desc    Verify the 6-digit OTP code submitted by the user
 * @route   POST /api/verify-otp or POST /api/auth/verify-email-otp
 * @access  Public
 */
export const verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // 1. Validate inputs
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Both email and 6-digit OTP are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = otp.toString().trim();

    // 2. Retrieve OTP record from storage
    const record = otpStorage.get(normalizedEmail);

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "No OTP was requested for this email, or it has already expired.",
      });
    }

    const now = Date.now();

    // 3. Expiration Check
    if (now > record.expiresAt) {
      otpStorage.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        message: "The verification code has expired. Please request a new one.",
      });
    }

    // 4. Brute-force protection: check failed attempts (max 5)
    if (record.attempts >= 5) {
      otpStorage.delete(normalizedEmail);
      return res.status(429).json({
        success: false,
        message: "Too many failed attempts. This OTP has been invalidated for security. Please request a new code.",
      });
    }

    // 5. Code comparison
    if (record.otp !== cleanOtp) {
      record.attempts += 1;
      const remainingAttempts = 5 - record.attempts;
      return res.status(400).json({
        success: false,
        message: `Invalid verification code. ${remainingAttempts} attempts remaining.`,
        remainingAttempts,
      });
    }

    // 6. Verification successful: Delete OTP immediately to prevent replay attacks
    otpStorage.delete(normalizedEmail);

    return res.status(200).json({
      success: true,
      message: "Email verified successfully!",
      email: normalizedEmail,
      verifiedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ [verifyEmailOTP Controller Error]:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while verifying the OTP.",
      error: error.message,
    });
  }
};
