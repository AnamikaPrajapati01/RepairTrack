import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { UserRound } from "lucide-react";
import "./SiteHeader.css";

const API_URL = import.meta.env.VITE_API_URL;

function getProfilePath(role) {
  if (role === "admin") return "/admin-dashboard";
  if (role === "technician") return "/technician-dashboard";
  return "/dashboard";
}

function SiteHeader() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadUser = async () => {
      const token = sessionStorage.getItem("repairTrackToken");

      if (!token) {
        if (!cancelled) {
          setUser(null);
          setChecking(false);
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();

        if (!response.ok || !data.user) {
          sessionStorage.removeItem("repairTrackToken");
          if (!cancelled) {
            setUser(null);
          }
          return;
        }

        if (!cancelled) {
          setUser(data.user);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    };

    loadUser();

    const handleAuthChange = () => {
      setChecking(true);
      loadUser();
    };

    window.addEventListener("repairtrack-auth-changed", handleAuthChange);

    return () => {
      cancelled = true;
      window.removeEventListener("repairtrack-auth-changed", handleAuthChange);
    };
  }, []);

  const profilePath = getProfilePath(user?.role);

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
          {checking ? (
            <span className="site-nav-checking" aria-hidden="true" />
          ) : user ? (
            <>
              <div className="site-user-chip" title={user.email || user.name}>
                <span className="site-user-avatar" aria-hidden="true">
                  {user.name?.charAt(0)?.toUpperCase() || (
                    <UserRound size={14} strokeWidth={2} />
                  )}
                </span>
                <span className="site-user-name">{user.name}</span>
              </div>
              <Link to={profilePath} className="site-register-link">
                My Profile
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="site-login-link">
                Login
              </Link>
              <Link to="/register" className="site-register-link">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
