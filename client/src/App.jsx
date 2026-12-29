export default function App() {
  return (
    <main className="page">
      <p className="eyebrow">Your business, online</p>
      <h1>A fresh start for your storefront.</h1>
      <p className="intro">
        The application foundation is ready. Product listings and order
        management can be built here next.
      </p>
      <a className="status" href="/api/health">
        <span className="status-dot" aria-hidden="true" />
        Check API status
      </a>
    </main>
  );
}
