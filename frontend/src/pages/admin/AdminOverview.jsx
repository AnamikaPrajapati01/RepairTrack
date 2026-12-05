import { Link } from "react-router-dom";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import { getRepairStats } from "../../utils/staffHelpers";

function AdminOverview() {
  const { repairs, loading, error } = useStaffRepairs();
  const stats = getRepairStats(repairs);

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Admin Overview</p>
          <h1>Dashboard</h1>
          <p>Live repair totals from your shop records.</p>
        </div>
        <Link to="/admin-dashboard/add-repair" className="staff-btn">
          Add Repair
        </Link>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}

      {loading ? (
        <div className="staff-empty">Loading dashboard...</div>
      ) : (
        <>
          <div className="staff-stats-grid">
            <article className="staff-stat-card">
              <span>Total Repairs</span>
              <strong>{stats.total}</strong>
            </article>
            <article className="staff-stat-card">
              <span>Active Repairs</span>
              <strong>{stats.active}</strong>
            </article>
            <article className="staff-stat-card">
              <span>Ready for Pickup</span>
              <strong>{stats.ready}</strong>
            </article>
            <article className="staff-stat-card">
              <span>Completed</span>
              <strong>{stats.completed}</strong>
            </article>
          </div>

          <div className="staff-panel">
            <div className="staff-panel-header">
              <h2>Quick actions</h2>
            </div>
            <div className="staff-empty" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/admin-dashboard/repairs" className="staff-btn secondary">
                View All Repairs
              </Link>
              <Link to="/admin-dashboard/technicians" className="staff-btn secondary">
                Manage Technicians
              </Link>
              <Link to="/admin-dashboard/devices" className="staff-btn secondary">
                Manage Devices
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default AdminOverview;
