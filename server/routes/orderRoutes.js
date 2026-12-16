import express from "express";
import Order from "../models/Order.js";
import { protect } from "../middleware/authMiddleware.js";
import { formatLocalTimeIST } from "../utils/timeUtils.js";

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Save a placed order to MongoDB
 * @access  Private (requires Bearer token or HttpOnly cookie)
 */
router.post("/", protect, async (req, res) => {
  try {
    const { orderId, customer, items, totalAmount, paymentMethod } = req.body;

    if (!orderId || !customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order ID, customer details, and items are required.",
      });
    }

    if (
      !customer.fullName?.trim() ||
      !customer.phone?.trim() ||
      !customer.address?.trim() ||
      !customer.city?.trim() ||
      !customer.state?.trim() ||
      !customer.pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete shipping address (name, phone, street, city, state, PIN code) is required.",
      });
    }

    if (paymentMethod && paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery (COD) is supported.",
      });
    }

    const normalizedCustomer = {
      ...customer,
      fullName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      email: (req.user.email || customer.email || "").trim().toLowerCase(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      state: customer.state.trim(),
      pincode: customer.pincode.trim(),
    };

    const now = new Date();
    const order = await Order.create({
      userId: req.user._id.toString(),
      orderId,
      customer: normalizedCustomer,
      items,
      totalAmount: Number(totalAmount) || 0,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      status: "Confirmed",
      placedAt: now,
      placedAtLocal: formatLocalTimeIST(now),
    });

    res.status(201).json({
      success: true,
      message: "Order saved to MongoDB.",
      order,
    });
  } catch (error) {
    console.error("❌ Save order error:", error);
    res.status(500).json({
      success: false,
      message: "Could not save order.",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/orders/my
 * @desc    Get logged-in user's order history
 * @access  Private
 */
router.get("/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id.toString() })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not fetch orders.",
      error: error.message,
    });
  }
});

export default router;
