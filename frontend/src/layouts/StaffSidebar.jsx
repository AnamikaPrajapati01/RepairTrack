import { NavLink } from "react-router-dom";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MonitorSmartphone,
  PlusCircle,
  Settings,
  UserRound,
  Users,
  Wrench,
  CircleCheckBig,
  PackageCheck,
  Timer,
} from "lucide-react";

const adminLinks = [
  { to: "/admin-dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin-dashboard/repairs", label: "All Repairs", icon: ClipboardList },
  { to: "/admin-dashboard/add-repair", label: "Add Repair", icon: PlusCircle },
  { to: "/admin-dashboard/devices", label: "Devices", icon: MonitorSmartphone },
  { to: "/admin-dashboard/technicians", label: "Technicians", icon: Users },
  {
    to: "/admin-dashboard/add-technician",
    label: "Add Technician",
    icon: Wrench,
  },
  { to: "/admin-dashboard/settings", label: "Settings", icon: Settings },
];

const technicianLinks = [
  {
    to: "/technician-dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/technician-dashboard/repairs",
    label: "My Repairs",
    icon: ClipboardList,
  },
  {
    to: "/technician-dashboard/in-progress",
    label: "In Progress",
    icon: Timer,
  },
  {
    to: "/technician-dashboard/ready",
    label: "Ready for Pickup",
    icon: PackageCheck,
  },
  {
    to: "/technician-dashboard/completed",
    label: "Completed",
    icon: CircleCheckBig,
  },
  {
    to: "/technician-dashboard/profile",
    label: "My Profile",
    icon: UserRound,
  },
];

function StaffSidebar({ role, user, onLogout, mobileOpen, onClose }) {
  const links = role === "admin" ? adminLinks : technicianLinks;
  const workspaceLabel =
    role === "admin" ? "Admin Workspace" : "Technician Workspace";

  return (
    <aside className={`staff-sidebar${mobileOpen ? " is-open" : ""}`}>
      <NavLink
        to={role === "admin" ? "/admin-dashboard" : "/technician-dashboard"}
        className="staff-sidebar-brand"
        onClick={onClose}
      >
        <span className="staff-sidebar-brand-icon">R</span>
        <div>
          <strong>RepairTrack</strong>
          <span>{workspaceLabel}</span>
        </div>
      </NavLink>

      <nav className="staff-sidebar-nav" aria-label="Staff navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `staff-nav-link${isActive ? " active" : ""}`
            }
            onClick={onClose}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="staff-sidebar-footer">
        <div className="staff-sidebar-user">
          <div className="staff-sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>
          <div>
            <strong>{user?.name || "Staff"}</strong>
            <span>{user?.role || role}</span>
          </div>
        </div>

        <button type="button" className="staff-logout-btn" onClick={onLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default StaffSidebar;
