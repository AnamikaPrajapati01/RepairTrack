import { useOutletContext } from "react-router-dom";

function AdminSettings() {
  const { user } = useOutletContext();

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <h1>Settings</h1>
          <p>Your admin profile details from the current session.</p>
        </div>
      </div>

      <div className="staff-panel staff-profile-card">
        <div className="staff-profile-grid">
          <div className="staff-profile-row">
            <span>Name</span>
            <strong>{user?.name || "—"}</strong>
          </div>
          <div className="staff-profile-row">
            <span>Email</span>
            <strong style={{ textTransform: "none" }}>
              {user?.email || "—"}
            </strong>
          </div>
          <div className="staff-profile-row">
            <span>Phone</span>
            <strong style={{ textTransform: "none" }}>
              {user?.phone || "—"}
            </strong>
          </div>
          <div className="staff-profile-row">
            <span>Role</span>
            <strong>{user?.role || "admin"}</strong>
          </div>
          <div className="staff-profile-row">
            <span>Status</span>
            <strong>
              {user?.isActive === false ? "Inactive" : "Active"}
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminSettings;
