import { Link } from "react-router-dom";
import "./SiteHeader.css";
import "./SiteFooter.css";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-top">
        <div className="site-footer-brand">
          <Link to="/" className="site-brand">
            RepairTrack
          </Link>
          <p>
            Laptop repair tracking for shops and the customers waiting on them.
          </p>
        </div>

        <nav className="site-footer-columns" aria-label="Footer">
          <div>
            <h3>Explore</h3>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/track">Track Repair</Link>
          </div>
          <div>
            <h3>Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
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
