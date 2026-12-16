import { useState, useEffect } from "react";
import {
  X,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Tag,
  Download,
  Copy,
  Clock,
  Sparkles,
  Loader2,
  Mail,
  AlertCircle,
  Banknote,
  Package,
} from "lucide-react";
import "./CheckoutModal.css";
import { lookupPincode } from "./CheckoutAddressForm.jsx";
import { sendOrderEmail } from "../utils/sendOrderEmail.js";

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  setCart,
  currentUser,
  onOrderPlaced,
  onRequireLogin,
}) {
  // Step: "checkout" | "processing" | "success" | "history"
  const [step, setStep] = useState("checkout");
  const [copiedId, setCopiedId] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [emailStatus, setEmailStatus] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const authToken = localStorage.getItem("shopgenie_token");
  const isAuthenticated = Boolean(currentUser && authToken);

  // Delivery Form State (auto-populated from logged-in user)
  const [formData, setFormData] = useState(() => ({
    fullName: currentUser?.name || "",
    phone: currentUser?.phone || "",
    email: currentUser?.email || "",
    address: "",
    landmark: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
  }));

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name || "",
        email: currentUser.email || prev.email || "",
      }));
    }
  }, [currentUser]);

  const paymentMethod = "COD";

  // Promo Code State
  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0); // in percentage or fixed
  const [discountType, setDiscountType] = useState("none"); // "percent" | "fixed" | "none"
  const [promoMessage, setPromoMessage] = useState(null);

  // Placed Order details
  const [orderSummary, setOrderSummary] = useState(null);

  // Auto PIN Code Lookup State
  const [isPinLoading, setIsPinLoading] = useState(false);
  const [pinError, setPinError] = useState(null);
  const [pinSuccess, setPinSuccess] = useState(false);

  // Effect: Auto-lookup City and State on entering 6-digit PIN
  useEffect(() => {
    const pin = (formData.pincode || "").toString().trim();

    if (pin.length === 6 && /^[1-9][0-9]{5}$/.test(pin)) {
      setIsPinLoading(true);
      setPinError(null);
      setPinSuccess(false);

      lookupPincode(pin)
        .then((loc) => {
          setFormData((prev) => ({
            ...prev,
            city: loc.city,
            state: loc.state,
          }));
          setPinSuccess(true);
          setPinError(null);
        })
        .catch((err) => {
          setPinError(
            err.message.includes("No location records")
              ? "Invalid PIN code"
              : "Could not auto-detect"
          );
          setPinSuccess(false);
        })
        .finally(() => {
          setIsPinLoading(false);
        });
    } else {
      setPinError(null);
      setPinSuccess(false);
      setIsPinLoading(false);
    }
  }, [formData.pincode]);

  // Lock scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && step !== "processing") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, step, onClose]);

  // Price calculations
  const itemsSubtotal = cart.reduce(
    (total, item) => total + item.price * (item.quantity || 1),
    0
  );

  const deliveryFee = itemsSubtotal >= 999 || itemsSubtotal === 0 ? 0 : 99;

  let discountAmount = 0;
  if (discountType === "percent") {
    discountAmount = Math.round((itemsSubtotal * appliedDiscount) / 100);
  } else if (discountType === "fixed") {
    discountAmount = Math.min(appliedDiscount, itemsSubtotal);
  }

  const grandTotal = Math.max(0, itemsSubtotal + deliveryFee - discountAmount);

  // Handle Promo Code Apply
  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (!code) return;

    if (code === "GENIE30") {
      setAppliedDiscount(30);
      setDiscountType("percent");
      setPromoMessage({
        type: "success",
        text: "Code GENIE30 applied! You saved 30% on your entire order.",
      });
    } else if (code === "WELCOME500") {
      if (itemsSubtotal >= 1500) {
        setAppliedDiscount(500);
        setDiscountType("fixed");
        setPromoMessage({
          type: "success",
          text: "Code WELCOME500 applied! Flat ₹500 discount unlocked.",
        });
      } else {
        setPromoMessage({
          type: "error",
          text: "Code WELCOME500 requires a minimum order value of ₹1,500.",
        });
      }
    } else {
      setPromoMessage({
        type: "error",
        text: "Invalid promo code. Try 'GENIE30' for 30% off!",
      });
    }
  };

  // Place Order Action (Auth Guard -> Validate -> Save DB -> Clear Cart -> Send EmailJS)
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setOrderError("");

    const token = localStorage.getItem("shopgenie_token");
    if (!currentUser || !token) {
      onRequireLogin?.();
      return;
    }

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const cleanPin = formData.pincode.trim();
    if (
      !formData.fullName.trim() ||
      cleanPhone.length < 10 ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.state.trim() ||
      !/^[1-9][0-9]{5}$/.test(cleanPin)
    ) {
      setOrderError(
        "Please enter a valid full name, 10-digit mobile number, street address, city, state, and 6-digit PIN code."
      );
      return;
    }

    const userEmail = (currentUser?.email || formData.email || "").trim();
    const customerPayload = {
      fullName: formData.fullName.trim(),
      phone: cleanPhone.slice(-10),
      email: userEmail,
      address: formData.address.trim(),
      landmark: formData.landmark.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: cleanPin,
    };

    const generatedOrderId = `SG-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3);
    const deliveryDateStr = deliveryDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    setStep("processing");

    try {
      const [res] = await Promise.all([
        fetch("/api/orders", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId: generatedOrderId,
            customer: customerPayload,
            items: cart.map((item) => ({
              id: String(item.id || item._id || ""),
              name: item.name,
              brand: item.brand || "",
              price: Number(item.price) || 0,
              qty: item.quantity || 1,
              image: item.image || "",
            })),
            totalAmount: grandTotal,
            paymentMethod: "COD",
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 1800)),
      ]);

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        if (res.status === 401) {
          setStep("checkout");
          onRequireLogin?.();
          return;
        }
        throw new Error(data?.message || "Could not place order. Please try again.");
      }

      const finalOrder = {
        orderId: data.order?.orderId || generatedOrderId,
        createdAt: data.order?.createdAt || new Date().toISOString(),
        customer: customerPayload,
        items: [...cart],
        subtotal: itemsSubtotal,
        deliveryFee,
        discount: discountAmount,
        total: grandTotal,
        paymentMethod: "COD",
        paymentStatus: data.order?.paymentStatus || "Pending",
        deliveryDate: deliveryDateStr,
        status: data.order?.status || "Confirmed",
      };

      try {
        const stored = localStorage.getItem("shopgenie_orders");
        const ordersList = stored ? JSON.parse(stored) : [];
        localStorage.setItem(
          "shopgenie_orders",
          JSON.stringify([finalOrder, ...ordersList])
        );
      } catch {
        // ignore localStorage error
      }

      setOrderSummary(finalOrder);
      setCart([]); // Clear cart only after order is saved in DB
      setStep("success");
      if (onOrderPlaced) onOrderPlaced(finalOrder);

      // Always prefer the authenticated email saved on the order from MongoDB JWT user
      const confirmedEmail = (
        data.order?.customer?.email ||
        currentUser?.email ||
        formData.email ||
        ""
      ).trim();

      // Immediately trigger EmailJS confirmation in its own try/catch (never rolls back saved order)
      try {
        await sendOrderEmail({
          orderId: finalOrder.orderId,
          userName: currentUser?.name || customerPayload.fullName,
          userEmail: confirmedEmail,
          shippingAddress: customerPayload,
          items: finalOrder.items,
          totalAmount: grandTotal,
          deliveryDate: deliveryDateStr,
        });
        setEmailStatus({
          sent: true,
          message: "Order confirmation email has been sent.",
        });
      } catch (emailErr) {
        const reason = emailErr?.text || emailErr?.message || "Unknown EmailJS error";
        console.warn("EmailJS confirmation failed:", reason);
        setEmailStatus({
          sent: false,
          message: `Your order is confirmed, but the email notification could not be sent (${reason}).`,
        });
      }
    } catch (err) {
      setOrderError(err.message || "Failed to place order. Please try again.");
      setStep("checkout");
    }
  };

  const handleOpenOrderHistory = async () => {
    setStep("history");
    setIsLoadingHistory(true);
    try {
      const token = localStorage.getItem("shopgenie_token");
      if (token) {
        const res = await fetch("/api/orders/my", {
          credentials: "include",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.success && Array.isArray(data.orders)) {
            setOrderHistory(data.orders);
            setIsLoadingHistory(false);
            return;
          }
        }
      }
    } catch {
      // Fallback to localStorage below
    }
    try {
      const stored = localStorage.getItem("shopgenie_orders");
      setOrderHistory(stored ? JSON.parse(stored) : []);
    } catch {
      setOrderHistory([]);
    }
    setIsLoadingHistory(false);
  };

  // Copy Order ID to clipboard
  const handleCopyOrderId = () => {
    if (!orderSummary?.orderId) return;
    navigator.clipboard?.writeText(orderSummary.orderId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Print/Download Receipt
  const handleDownloadInvoice = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="checkout-overlay" onClick={step === "processing" ? undefined : onClose}>
      <div
        className="checkout-modal"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* ================= MODAL HEADER ================= */}
        <div className="checkout-header">
          <div className="checkout-header-info">
            <div className="checkout-brand-badge">
              <Sparkles size={16} />
              <span>SHOPGENIE SECURE PAY</span>
            </div>
            <h2>
              {step === "success"
                ? "Order Confirmed!"
                : step === "history"
                ? "Your Order History"
                : step === "processing"
                ? "Saving Your Order..."
                : "Cash on Delivery Checkout"}
            </h2>
          </div>

          {step !== "processing" && (
            <button
              className="checkout-close-btn"
              onClick={onClose}
              aria-label="Close checkout"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* ================= MODAL BODY ================= */}
        <div className="checkout-body" data-lenis-prevent>
          {!isAuthenticated && step !== "success" && step !== "history" ? (
            <div className="checkout-processing-view">
              <Lock size={44} color="#ea580c" />
              <h3>Sign In Required for Checkout</h3>
              <p>
                Please log in to your ShopGenie account to place a Cash on Delivery order.
                Your cart ({cart.length} item{cart.length === 1 ? "" : "s"}) is safely preserved.
              </p>
              <button
                type="button"
                className="btn-place-order"
                style={{ maxWidth: "260px", marginTop: "12px" }}
                onClick={() => onRequireLogin?.()}
              >
                <span>Log In to Continue</span>
                <ArrowRight size={15} />
              </button>
            </div>
          ) : step === "processing" ? (
            /* PROCESSING VIEW */
            <div className="checkout-processing-view">
              <div className="processing-spinner-ring">
                <div></div>
                <div></div>
                <div></div>
              </div>
              <h3>Confirming Your COD Order...</h3>
              <p>Saving your order and reserving stock for Cash on Delivery.</p>
              <div className="processing-safety-note">
                <Lock size={14} />
                <span>256-bit bank-grade TLS encryption • Do not refresh</span>
              </div>
            </div>
          ) : step === "history" ? (
            /* ORDER HISTORY VIEW */
            <div className="checkout-success-view" style={{ textAlign: "left" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
                  <Package size={18} color="#ea580c" /> Recent Orders ({orderHistory.length})
                </h3>
                <button
                  type="button"
                  className="btn-download-receipt"
                  onClick={() => setStep(orderSummary ? "success" : "checkout")}
                >
                  Back
                </button>
              </div>
              {isLoadingHistory ? (
                <p>Loading your orders...</p>
              ) : orderHistory.length === 0 ? (
                <p>No orders found yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
                  {orderHistory.map((ord) => (
                    <div
                      key={ord.orderId}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                        padding: "14px",
                        background: "#f8fafc",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                        <strong>{ord.orderId}</strong>
                        <span style={{ fontSize: "12px", fontWeight: 700, color: "#ea580c" }}>
                          {ord.paymentMethod || "COD"} • Payment {ord.paymentStatus || "Pending"}
                        </span>
                      </div>
                      <div style={{ fontSize: "13px", color: "#475569", marginTop: "6px" }}>
                        {(ord.items || []).map((i) => `${i.qty || i.quantity || 1}x ${i.name}`).join(", ")}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", fontSize: "13px" }}>
                        <span>Status: <strong>{ord.status || "Confirmed"}</strong></span>
                        <strong>₹{Number(ord.totalAmount ?? ord.total ?? 0).toLocaleString("en-IN")}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : step === "success" && orderSummary ? (
            /* ORDER SUCCESS VIEW */
            <div className="checkout-success-view">
              <div className="success-icon-wrap">
                <CheckCircle2 size={54} color="#16a34a" />
              </div>

              <span className="success-tag">COD ORDER CONFIRMED • PAYMENT PENDING</span>
              <h2 className="success-title">Thank You, {orderSummary.customer.fullName}!</h2>
              <p className="success-subtitle">
                Your Cash on Delivery order is confirmed. Pay{" "}
                <strong>₹{orderSummary.total.toLocaleString("en-IN")}</strong> in cash upon delivery.
              </p>

              {emailStatus && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    marginBottom: "14px",
                    background: emailStatus.sent ? "#ecfdf5" : "#fffbeb",
                    color: emailStatus.sent ? "#065f46" : "#92400e",
                    border: `1px solid ${emailStatus.sent ? "#a7f3d0" : "#fde68a"}`,
                  }}
                >
                  {emailStatus.sent ? <Mail size={15} /> : <AlertCircle size={15} />}
                  <span>{emailStatus.message}</span>
                </div>
              )}

              {/* Order ID Pill */}
              <div className="order-id-chip">
                <span>Order ID: <strong>{orderSummary.orderId}</strong></span>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="copy-id-btn"
                  title="Copy Order ID"
                >
                  {copiedId ? <CheckCircle2 size={13} color="#16a34a" /> : <Copy size={13} />}
                  <span>{copiedId ? "Copied" : "Copy"}</span>
                </button>
              </div>

              {/* Live Tracking Progress Bar */}
              <div className="order-tracking-card">
                <div className="tracking-header">
                  <div className="tracking-delivery-date">
                    <Truck size={17} color="#ea580c" />
                    <span>Estimated Delivery: <strong>{orderSummary.deliveryDate}</strong></span>
                  </div>
                  <span className="courier-badge">Courier: BlueDart Express</span>
                </div>

                <div className="tracking-stepper">
                  <div className="step-point completed">
                    <div className="step-circle">✓</div>
                    <span className="step-label">Order Placed</span>
                    <span className="step-time">Just Now</span>
                  </div>
                  <div className="step-line active"></div>
                  <div className="step-point current">
                    <div className="step-circle">●</div>
                    <span className="step-label">Processing</span>
                    <span className="step-time">In Progress</span>
                  </div>
                  <div className="step-line"></div>
                  <div className="step-point">
                    <div className="step-circle">3</div>
                    <span className="step-label">Dispatched</span>
                    <span className="step-time">Tomorrow</span>
                  </div>
                  <div className="step-line"></div>
                  <div className="step-point">
                    <div className="step-circle">4</div>
                    <span className="step-label">Delivered</span>
                    <span className="step-time">{orderSummary.deliveryDate}</span>
                  </div>
                </div>
              </div>

              {/* Summary Details Grid */}
              <div className="order-details-summary-grid">
                <div className="summary-col">
                  <h4>Delivery Address</h4>
                  <p><strong>{orderSummary.customer.fullName}</strong></p>
                  <p>{orderSummary.customer.address}</p>
                  {orderSummary.customer.landmark && <p>Near {orderSummary.customer.landmark}</p>}
                  <p>
                    {orderSummary.customer.city}, {orderSummary.customer.state} - {orderSummary.customer.pincode}
                  </p>
                  <p className="phone-line">📱 {orderSummary.customer.phone}</p>
                </div>

                <div className="summary-col">
                  <h4>Payment Information</h4>
                  <p><strong>Method:</strong> Cash on Delivery (COD)</p>
                  <p><strong>Payment Status:</strong> {orderSummary.paymentStatus || "Pending"}</p>
                  <p><strong>Items ({orderSummary.items.length}):</strong> ₹{orderSummary.subtotal.toLocaleString("en-IN")}</p>
                  {orderSummary.discount > 0 && (
                    <p className="discount-green">
                      <strong>Discount:</strong> -₹{orderSummary.discount.toLocaleString("en-IN")}
                    </p>
                  )}
                  <p><strong>Delivery:</strong> {orderSummary.deliveryFee === 0 ? "FREE" : `₹${orderSummary.deliveryFee}`}</p>
                  <p className="grand-total-line">
                    <strong>Payable on Delivery:</strong> ₹{orderSummary.total.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="success-actions-footer">
                <button
                  type="button"
                  className="btn-download-receipt"
                  onClick={handleOpenOrderHistory}
                >
                  <Package size={15} />
                  <span>Order History</span>
                </button>
                <button
                  type="button"
                  className="btn-download-receipt"
                  onClick={handleDownloadInvoice}
                >
                  <Download size={15} />
                  <span>Download Invoice</span>
                </button>
                <button
                  type="button"
                  className="btn-continue-shopping"
                  onClick={onClose}
                >
                  <span>Continue Shopping</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            /* CHECKOUT FORM VIEW (2 Columns) */
            <form className="checkout-main-form" onSubmit={handlePlaceOrder}>
              {/* LEFT COLUMN: Shipping & Payment */}
              <div className="checkout-left-pane">
                {/* 1. Delivery Contact & Address */}
                <section className="checkout-section-box">
                  <div className="section-title-row">
                    <div className="section-number">1</div>
                    <h3>Shipping & Delivery Address</h3>
                  </div>

                  <div className="form-fields-grid">
                    <div className="form-field-group span-2">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field-group">
                      <label>Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field-group">
                      <label>Registered Email (Account Verified)</label>
                      <input
                        type="email"
                        readOnly
                        value={currentUser?.email || formData.email || ""}
                        style={{ background: "#f8fafc", color: "#475569", cursor: "not-allowed" }}
                      />
                    </div>

                    <div className="form-field-group span-2">
                      <label>Flat, House no., Building, Street Address *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Flat 402, Sunshine Heights, Linking Road"
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field-group">
                      <label>Landmark (Optional)</label>
                      <input
                        type="text"
                        placeholder="Near Metro Station, Opposite Bank..."
                        value={formData.landmark}
                        onChange={(e) =>
                          setFormData({ ...formData, landmark: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label>PIN Code *</label>
                        {isPinLoading && (
                          <span style={{ fontSize: "11px", color: "#ea580c", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <Loader2 size={12} className="animate-spin" /> Detecting...
                          </span>
                        )}
                        {pinSuccess && (
                          <span style={{ fontSize: "11px", color: "#16a34a", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                            <CheckCircle2 size={12} /> Auto-filled
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        placeholder="e.g. 400001"
                        value={formData.pincode}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setFormData({ ...formData, pincode: val });
                        }}
                      />
                      {pinError && (
                        <span style={{ fontSize: "11px", color: "#dc2626", marginTop: "3px", display: "block" }}>
                          {pinError}
                        </span>
                      )}
                    </div>

                    <div className="form-field-group">
                      <label>City *</label>
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field-group">
                      <label>State *</label>
                      <input
                        type="text"
                        required
                        value={formData.state}
                        onChange={(e) =>
                          setFormData({ ...formData, state: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </section>

                {/* 2. Payment Method (Cash on Delivery Only) */}
                <section className="checkout-section-box">
                  <div className="section-title-row">
                    <div className="section-number">2</div>
                    <h3>Payment Method</h3>
                  </div>

                  <div className="payment-options-grid">
                    <div className="payment-option-card selected" style={{ gridColumn: "1 / -1" }}>
                      <div className="option-radio"></div>
                      <div className="option-info">
                        <strong>Cash on Delivery (Pay on Cash)</strong>
                        <span>
                          Pay <strong>₹{grandTotal.toLocaleString("en-IN")}</strong> in cash when your order arrives
                        </span>
                      </div>
                      <Banknote size={20} className="option-icon" />
                    </div>
                  </div>

                  <div className="payment-details-pane cod-pane">
                    <div className="cod-notice">
                      <CheckCircle2 size={16} color="#16a34a" />
                      <span>
                        Exact payable amount upon delivery: <strong>₹{grandTotal.toLocaleString("en-IN")}</strong>. Zero cash handling fee.
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: Order Summary */}
              <div className="checkout-right-pane">
                <div className="order-summary-box">
                  <h3>Order Summary</h3>
                  <p className="summary-item-count">{cart.length} item(s) in bag</p>

                  {/* Mini Item List */}
                  <div className="summary-items-scroll">
                    {cart.map((item) => (
                      <div key={item.id} className="summary-mini-item">
                        <img src={item.image} alt={item.name} />
                        <div className="summary-item-meta">
                          <h5>{item.name}</h5>
                          <span className="qty-tag">Qty: {item.quantity || 1}</span>
                        </div>
                        <span className="item-price">
                          ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon Box */}
                  <div className="checkout-coupon-box">
                    <div className="coupon-input-row">
                      <Tag size={15} className="coupon-icon" />
                      <input
                        type="text"
                        placeholder="Discount code (e.g. GENIE30)"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                      />
                      <button type="button" onClick={handleApplyPromo}>
                        Apply
                      </button>
                    </div>
                    {promoMessage && (
                      <p className={`promo-alert ${promoMessage.type}`}>
                        {promoMessage.text}
                      </p>
                    )}
                  </div>

                  {/* Price Calculation Breakdown */}
                  <div className="summary-calculation">
                    <div className="calc-row">
                      <span>Subtotal</span>
                      <span>₹{itemsSubtotal.toLocaleString("en-IN")}</span>
                    </div>

                    <div className="calc-row">
                      <span>Shipping Fee</span>
                      <span>{deliveryFee === 0 ? <strong className="green-txt">FREE</strong> : `₹${deliveryFee}`}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="calc-row discount-row">
                        <span>Discount Applied</span>
                        <span className="green-txt">-₹{discountAmount.toLocaleString("en-IN")}</span>
                      </div>
                    )}

                    <div className="calc-row total-row">
                      <span>Grand Total</span>
                      <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {orderError && (
                    <div
                      style={{
                        background: "#fef2f2",
                        color: "#b91c1c",
                        border: "1px solid #fecaca",
                        borderRadius: "8px",
                        padding: "9px 12px",
                        fontSize: "12.5px",
                        marginBottom: "10px",
                      }}
                    >
                      {orderError}
                    </div>
                  )}

                  {/* Place Order CTA Button */}
                  <button type="submit" className="btn-place-order">
                    <Lock size={15} />
                    <span>Place COD Order • ₹{grandTotal.toLocaleString("en-IN")}</span>
                  </button>

                  {/* Trust & Guarantee Badges */}
                  <div className="checkout-trust-badges">
                    <div className="trust-pill">
                      <ShieldCheck size={13} color="#16a34a" />
                      <span>100% Buyer Protection</span>
                    </div>
                    <div className="trust-pill">
                      <Clock size={13} color="#ea580c" />
                      <span>7-Day Replacement</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
