import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import StaffSidebar from "./StaffSidebar";
import { clearToken } from "../utils/staffHelpers";
import "./StaffSidebar.css";
import "./StaffPages.css";

function StaffLayout({ role, user }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    clearToken();
    navigate("/login");
  };

  return (
    <div className={`staff-shell${mobileOpen ? " sidebar-open" : ""}`}>
      <StaffSidebar
        role={role}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {mobileOpen ? (
        <button
          type="button"
          className="staff-sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="staff-shell-main">
        <div className="staff-topbar">
          <button
            type="button"
            className="staff-menu-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <strong>
            {role === "admin" ? "Admin Dashboard" : "Technician Dashboard"}
          </strong>
        </div>

        <div className="staff-shell-content">
          <Outlet context={{ user, role }} />
        </div>
      </div>
    </div>
  );
}

export default StaffLayout;
