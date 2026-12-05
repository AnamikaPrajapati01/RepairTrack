import { NavLink } from "react-router-dom";
import {
  Archive,
  ClipboardList,
  CircleCheckBig,
  LayoutDashboard,
  LogOut,
  MonitorSmartphone,
  PackageCheck,
  PlusCircle,
  Settings,
  Timer,
  UserPlus,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";

const adminLinks = [
  {
    to: "/admin-dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  { to: "/admin-dashboard/repairs", label: "All Repairs", icon: Wrench },
  {
    to: "/admin-dashboard/add-repair",
    label: "Add Repair",
    icon: PlusCircle,
  },
  {
    to: "/admin-dashboard/archived-repairs",
    label: "Archived Repairs",
    icon: Archive,
  },
  {
    to: "/admin-dashboard/devices",
    label: "Devices",
    icon: MonitorSmartphone,
  },
  { to: "/admin-dashboard/technicians", label: "Technicians", icon: Users },
  {
    to: "/admin-dashboard/add-technician",
    label: "Add Technician",
    icon: UserPlus,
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
    to: "/technician-dashboard/add-repair",
    label: "Add Repair",
    icon: PlusCircle,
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
  const panelLabel = role === "admin" ? "Admin Panel" : "Technician Panel";

  return (
    <aside className={`staff-sidebar${mobileOpen ? " is-open" : ""}`}>
      <NavLink
        to={role === "admin" ? "/admin-dashboard" : "/technician-dashboard"}
        className="staff-sidebar-brand"
        onClick={onClose}
      >
        <strong>RepairTrack</strong>
        <span>{panelLabel}</span>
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
            <Icon size={16} strokeWidth={1.8} />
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
          <LogOut size={16} strokeWidth={1.8} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default StaffSidebar;
