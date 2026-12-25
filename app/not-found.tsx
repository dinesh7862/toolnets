export default function NotFound() {
  return (
    <div className="narrow" style={{ padding: "64px 0", textAlign: "center" }}>
      <h1>404 — Page not found</h1>
      <p style={{ marginTop: 12 }}>
        The tool or page you were looking for doesn&apos;t exist or may have
        moved.
      </p>
      <div className="actions" style={{ justifyContent: "center", marginTop: 24 }}>
        <a className="primary" href="/" style={{ padding: "10px 20px", borderRadius: 10 }}>
          Go home
        </a>
        <a href="/all-tools/">Browse all tools</a>
      </div>
    </div>
  );
}
