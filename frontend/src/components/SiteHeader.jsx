import { Link, NavLink } from "react-router-dom";
import "./SiteHeader.css";

function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="site-brand">
          RepairTrack<span>.</span>
        </Link>

        <nav className="site-nav-links" aria-label="Primary">
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/how-it-works">How it works</NavLink>
          <NavLink to="/track">Track</NavLink>
        </nav>

        <div className="site-nav-actions">
          <Link to="/login" className="site-login-link">
            Log in
          </Link>
          <Link to="/register" className="site-register-link">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
