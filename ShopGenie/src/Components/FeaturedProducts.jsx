import "./FeaturedProducts.css";
import { products } from "../data/featuredProductsData.js";

function FeaturedProducts({ onAddToCart, onToggleWishlist, wishlist }) {
  return (
    <section className="featured-products" id="products">
      <div className="featured-heading">
        <p className="featured-label">HANDPICKED FOR YOU</p>
        <h2>Featured Products</h2>
        <p>
          Discover your next favorite pieces,
          curated just for your style.
        </p>
      </div>

      <div className="products-grid">
        {products.map((product) => {
          const isWishlisted = wishlist.some(
            (item) => item.id === product.id
          );

          return (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />

                <button
                  className={`product-wishlist ${
                    isWishlisted ? "active" : ""
                  }`}
                  onClick={() => onToggleWishlist(product)}
                  aria-label="Toggle wishlist"
                >
                  {isWishlisted ? "♥" : "♡"}
                </button>
              </div>

              <div className="product-info">
                <p className="product-category">
                  {product.category}
                </p>

                <h3>{product.name}</h3>

                <div className="product-bottom">
                  <span className="product-price">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>

                  <span className="product-rating">
                    ★ {product.rating}
                  </span>
                </div>

                <button
                  className="add-to-cart"
                  onClick={() => onAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedProducts;
