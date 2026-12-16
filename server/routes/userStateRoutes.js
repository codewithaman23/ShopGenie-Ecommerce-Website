import express from "express";
import mongoose from "mongoose";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @route   GET /api/user/state
 * @desc    Fetch logged-in user's saved cart & wishlist from MongoDB
 * @access  Private
 */
router.get("/state", protect, async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const doc = await db
      .collection("user_states")
      .findOne({ userId: req.user._id.toString() });

    res.status(200).json({
      success: true,
      cart: doc?.cart || [],
      wishlist: doc?.wishlist || [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/user/state
 * @desc    Save logged-in user's cart & wishlist to MongoDB
 * @access  Private
 */
router.put("/state", protect, async (req, res) => {
  try {
    const { cart = [], wishlist = [] } = req.body;
    const db = mongoose.connection.db;

    await db.collection("user_states").updateOne(
      { userId: req.user._id.toString() },
      {
        $set: {
          userId: req.user._id.toString(),
          cart: Array.isArray(cart) ? cart : [],
          wishlist: Array.isArray(wishlist) ? wishlist : [],
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
