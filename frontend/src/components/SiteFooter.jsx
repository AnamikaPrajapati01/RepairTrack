import { Link } from "react-router-dom";
import "./SiteHeader.css";
import "./SiteFooter.css";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link to="/" className="site-brand">
        <span className="site-brand-mark" aria-hidden="true">
          R
        </span>
        RepairTrack
      </Link>
      <p>Laptop repair tracking for shops and the people waiting on them.</p>
      <nav className="site-footer-links" aria-label="Footer">
        <Link to="/features">Features</Link>
        <Link to="/how-it-works">How it works</Link>
        <Link to="/track">Track a repair</Link>
      </nav>
      <span>© {new Date().getFullYear()} RepairTrack</span>
    </footer>
  );
}

export default SiteFooter;
