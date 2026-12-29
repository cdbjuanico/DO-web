import { useState } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router-dom";
import { products } from "./data/products.js";
import OrderPage from "./pages/OrderPage.jsx";

function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Daddy's Oven home">
        <span className="brand-mark" aria-hidden="true">D</span>
        <span className="brand-name">Daddy&apos;s Oven</span>
      </Link>
      <nav className="navigation" aria-label="Main navigation">
        <NavLink className={({ isActive }) => isActive ? "navigation-link is-active" : "navigation-link"} to="/" end>
          Home
        </NavLink>
        <NavLink className={({ isActive }) => isActive ? "navigation-link is-active" : "navigation-link"} to="/products">
          Products
        </NavLink>
        <NavLink className={({ isActive }) => isActive ? "navigation-link is-active" : "navigation-link"} to="/order">
          Order
        </NavLink>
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

function HomePage() {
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
          <Link className="button button-dark" to="/products">
            Explore our products <span aria-hidden="true">↗</span>
          </Link>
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
            <Link className="text-link" to="/products">
              See all products <span aria-hidden="true">→</span>
            </Link>
          </div>
          <article className="featured-card">
            <ProductArtwork product={featuredProduct} />
            <div className="featured-details">
              <span className="product-kicker">Featured from Daddy&apos;s Oven</span>
              <h3>{featuredProduct.name}</h3>
              <p>{featuredProduct.description}</p>
              <Link className="text-link" to="/products">
                View the catalogue <span aria-hidden="true">→</span>
              </Link>
              <Link className="button button-dark featured-order-button" to={`/order?product=${featuredProduct.id}`}>
                Order this product <span aria-hidden="true">↗</span>
              </Link>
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

function CataloguePage() {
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
              <Link className="button button-dark" to={`/order?product=${product.id}`}>
                Order this product
              </Link>
            </div>
          </article>
        ))}
      </div>
      <footer className="site-footer">
        <Link className="text-link" to="/">
          <span aria-hidden="true">←</span> Back to home
        </Link>
        <span>More good things coming soon.</span>
      </footer>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="order-page page-width">
      <section className="order-confirmation">
        <p className="eyebrow">Page not found</p>
        <h1>That page isn&apos;t here.</h1>
        <Link className="button button-dark" to="/products">Browse products</Link>
      </section>
    </main>
  );
}

function AppRoutes() {
  return (
    <>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<CataloguePage />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
