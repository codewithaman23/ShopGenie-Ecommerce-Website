import emailjs from "@emailjs/browser";

/**
 * Formats order details and sends a Cash on Delivery confirmation email
 * to the logged-in user's registered email address via EmailJS.
 */
export async function sendOrderEmail({
  orderId,
  userName,
  userEmail,
  shippingAddress,
  items = [],
  totalAmount = 0,
  deliveryDate = "",
}) {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!userEmail || !String(userEmail).trim()) {
    throw new Error("Logged-in user email address is missing.");
  }

  if (
    !serviceId ||
    !templateId ||
    !publicKey ||
    serviceId.startsWith("your_") ||
    templateId.startsWith("your_") ||
    publicKey.startsWith("your_")
  ) {
    throw new Error("EmailJS credentials are not configured in .env.");
  }

  const formattedItems = items
    .map((item) => {
      const qty = item.quantity || item.qty || 1;
      const lineTotal = (Number(item.price) || 0) * qty;
      return `${qty}x ${item.name} — ₹${lineTotal.toLocaleString("en-IN")}`;
    })
    .join("\n");

  const productNames = items
    .map((item) => `${item.name} (x${item.quantity || item.qty || 1})`)
    .join(", ");

  const ordersArray = items.map((item) => {
    const qty = item.quantity || item.qty || 1;
    const price = Number(item.price) || 0;
    return {
      name: item.name,
      units: qty,
      qty,
      price: (price * qty).toLocaleString("en-IN"),
      image_url: item.image || "",
    };
  });

  const formattedAddress = [
    shippingAddress.fullName,
    shippingAddress.address,
    shippingAddress.landmark ? `Near ${shippingAddress.landmark}` : "",
    `${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}`,
    `Phone: ${shippingAddress.phone}`,
  ]
    .filter(Boolean)
    .join(", ");

  const cleanEmail = userEmail.trim();
  const cleanName = userName || shippingAddress.fullName || "Shopper";
  const formattedTotal = Number(totalAmount).toLocaleString("en-IN");

  const templateParams = {
    to_name: cleanName,
    name: cleanName,
    to_email: cleanEmail,
    email: cleanEmail,
    user_email: cleanEmail,
    reply_to: cleanEmail,
    order_id: orderId,
    orders: ordersArray,
    order_items: formattedItems,
    items: formattedItems,
    products: productNames,
    product_name: productNames,
    product_names: productNames,
    items_count: items.reduce((sum, i) => sum + (i.quantity || i.qty || 1), 0),
    shipping_address: formattedAddress,
    delivery_address: formattedAddress,
    address: formattedAddress,
    full_address: formattedAddress,
    street_address: shippingAddress.address,
    city: shippingAddress.city,
    state: shippingAddress.state,
    pincode: shippingAddress.pincode,
    phone: shippingAddress.phone,
    total_amount: formattedTotal,
    total: formattedTotal,
    payment_method: "Cash on Delivery (Pay on Cash)",
    payment_status: "Pending",
    estimated_delivery: deliveryDate || "Within 3–5 business days",
  };

  return await emailjs.send(serviceId, templateId, templateParams, {
    publicKey,
  });
}
