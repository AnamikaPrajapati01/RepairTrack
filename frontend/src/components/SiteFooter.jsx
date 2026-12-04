import { Link } from "react-router-dom";
import "./SiteHeader.css";
import "./SiteFooter.css";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <div className="site-footer-brand">
          <Link to="/" className="site-brand">
            <span className="site-brand-mark" aria-hidden="true">
              R
            </span>
            RepairTrack
          </Link>
          <p>
            Laptop repair tracking for shops and the people waiting on them.
          </p>
        </div>

        <nav className="site-footer-columns" aria-label="Footer">
          <div>
            <h3>Product</h3>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/track">Track a repair</Link>
          </div>
          <div>
            <h3>Account</h3>
            <Link to="/login">Log in</Link>
            <Link to="/register">Create account</Link>
            <Link to="/dashboard">Customer dashboard</Link>
          </div>
        </nav>
      </div>

      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} RepairTrack</span>
        <span>Repair status, made visible.</span>
      </div>
    </footer>
  );
}

export default SiteFooter;
