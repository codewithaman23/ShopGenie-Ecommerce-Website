import express from "express";
import {
  sendEmailOTP,
  verifyEmailOTP,
} from "../controllers/emailOtpController.js";

const router = express.Router();

/**
 * @route   POST /api/send-otp
 * @desc    Accepts { email }, generates 6-digit OTP, sends via Nodemailer Gmail
 */
router.post("/send-otp", sendEmailOTP);

/**
 * @route   POST /api/verify-otp
 * @desc    Accepts { email, otp }, verifies matches & expiration
 */
router.post("/verify-otp", verifyEmailOTP);

export default router;
