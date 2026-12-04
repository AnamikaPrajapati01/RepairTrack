import { Link, NavLink } from "react-router-dom";
import "./SiteHeader.css";

function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="site-brand">
          RepairTrack
        </Link>

        <nav className="site-nav-links" aria-label="Primary">
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/how-it-works">How It Works</NavLink>
          <NavLink to="/track">Track Repair</NavLink>
        </nav>

        <div className="site-nav-actions">
          <Link to="/login" className="site-login-link">
            Login
          </Link>
          <Link to="/register" className="site-register-link">
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
