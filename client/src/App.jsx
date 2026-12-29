import { useState } from "react";
import { products } from "./data/products.js";
import OrderPage from "./pages/OrderPage.jsx";

function SiteHeader({ activePage, orderingEnabled }) {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="Daddy's Oven home">
        <span className="brand-mark" aria-hidden="true">D</span>
        <span className="brand-name">Daddy&apos;s Oven</span>
      </a>
      <nav className="navigation" aria-label="Main navigation">
        <a className={activePage === "home" ? "navigation-link is-active" : "navigation-link"} href="/">
          Home
        </a>
        <a className={activePage === "products" ? "navigation-link is-active" : "navigation-link"} href="/products">
          Products
        </a>
        {orderingEnabled && (
          <a className={activePage === "order" ? "navigation-link is-active" : "navigation-link"} href="/order">
            Order
          </a>
        )}
      </nav>
    </header>
  );
}

function ProductArtwork({ product }) {
  return (
    <div
      className={`product-art product-art--${product.id}`}
      role="img"
      aria-label={`Image placeholder for ${product.name}`}
    >
      <span className="art-sun" aria-hidden="true" />
      <span className="art-illustration" aria-hidden="true" />
      <span className="art-caption">Photo coming soon</span>
    </div>
  );
}

function HomePage({ orderingEnabled }) {
  const [featuredProduct] = useState(
    () => products[Math.floor(Math.random() * products.length)],
  );

  return (
    <main>
      <section className="hero page-width">
        <div className="hero-copy">
          <p className="eyebrow">A little something from our kitchen</p>
          <h1>Good things are <em>oven</em> the way.</h1>
          <p className="hero-intro">
            Welcome to Daddy&apos;s Oven — a home for the good food we love to
            share.
          </p>
          <a className="button button-dark" href="/products">
            Explore our products <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="hero-note" aria-hidden="true">
          <span className="note-line" />
          <span>Baked and made<br />with care</span>
        </div>
        <div className="hero-decoration hero-decoration--one" aria-hidden="true" />
        <div className="hero-decoration hero-decoration--two" aria-hidden="true" />
      </section>

      {featuredProduct && (
        <section className="featured-section page-width" aria-labelledby="featured-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A good place to start</p>
              <h2 id="featured-title">On the menu</h2>
            </div>
            <a className="text-link" href="/products">
              See all products <span aria-hidden="true">→</span>
            </a>
          </div>
          <article className="featured-card">
            <ProductArtwork product={featuredProduct} />
            <div className="featured-details">
              <span className="product-kicker">Featured from Daddy&apos;s Oven</span>
              <h3>{featuredProduct.name}</h3>
              <p>{featuredProduct.description}</p>
              <a className="text-link" href="/products">
                View the catalogue <span aria-hidden="true">→</span>
              </a>
              {orderingEnabled && (
                <a className="button button-dark featured-order-button" href={`/order?product=${featuredProduct.id}`}>
                  Order this product <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        </section>
      )}

      <footer className="site-footer page-width">
        <span>Daddy&apos;s Oven</span>
        <span>Made to be shared.</span>
      </footer>
    </main>
  );
}

function CataloguePage({ orderingEnabled }) {
  return (
    <main className="catalogue page-width">
      <div className="catalogue-heading">
        <p className="eyebrow">Made with care at Daddy&apos;s Oven</p>
        <h1>Our products</h1>
        <p className="catalogue-intro">
          Get to know what&apos;s coming out of our kitchen.
        </p>
      </div>
      <div className="product-grid">
        {products.map((product, index) => (
          <article className="catalogue-card" key={product.id}>
            <ProductArtwork product={product} />
            <div className="catalogue-card-copy">
              <span className="product-kicker">
                {String(index + 1).padStart(2, "0")} / Daddy&apos;s Oven
              </span>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              {orderingEnabled && (
                <a className="button button-dark" href={`/order?product=${product.id}`}>
                  Order this product
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <footer className="site-footer">
        <a className="text-link" href="/">
          <span aria-hidden="true">←</span> Back to home
        </a>
        <span>More good things coming soon.</span>
      </footer>
    </main>
  );
}

function OrderingUnavailablePage() {
  return (
    <main className="order-page page-width">
      <section className="order-confirmation">
        <p className="eyebrow">Online ordering</p>
        <h1>Ordering is coming soon.</h1>
        <p>
          We&apos;re setting up secure order storage. Browse the catalogue in
          the meantime.
        </p>
        <a className="button button-dark" href="/products">
          Browse products
        </a>
      </section>
    </main>
  );
}

export default function App() {
  const path = window.location.pathname;
  const orderingEnabled = __ORDERING_ENABLED__;
  const activePage =
    path === "/products"
      ? "products"
      : path === "/order" && orderingEnabled
        ? "order"
        : "home";

  return (
    <>
      <SiteHeader activePage={activePage} orderingEnabled={orderingEnabled} />
      {path === "/order" ? (
        orderingEnabled ? <OrderPage /> : <OrderingUnavailablePage />
      ) : activePage === "products" ? (
        <CataloguePage orderingEnabled={orderingEnabled} />
      ) : (
        <HomePage orderingEnabled={orderingEnabled} />
      )}
    </>
  );
}
