
import "./CartDrawer.css";

function CartDrawer({
  isOpen,
  onClose,
  cart,
  setCart,
  onProceedToCheckout,
}) {
  const updateQuantity = (id, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: (item.quantity || 1) + change,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.id !== id)
    );
  };

  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * (item.quantity || 1),
    0
  );

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside
        className="cart-drawer"
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-header">
          <div>
            <h2>Your Cart</h2>
            <p>{cart.length} product(s) in your bag</p>
          </div>

          <button
            className="cart-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        <div className="cart-items" data-lenis-prevent>
          {cart.length === 0 ? (
            <div className="empty-cart">
              <span>🛍️</span>
              <h3>Your cart is empty</h3>
              <p>Discover something you love.</p>
              <button onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />

                <div className="cart-item-details">
                  <h3>{item.name}</h3>
                  <p>
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>

                  <div className="cart-quantity">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>

                    <span>{item.quantity || 1}</span>

                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  className="cart-remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-subtotal">
              <span>Subtotal</span>
              <strong>
                ₹{subtotal.toLocaleString("en-IN")}
              </strong>
            </div>

            <p>Shipping and taxes calculated at checkout.</p>

            <button
              className="checkout-button"
              onClick={() => {
                onClose();
                if (onProceedToCheckout) {
                  onProceedToCheckout();
                }
              }}
            >
              Buy Now • Proceed to Checkout →
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
