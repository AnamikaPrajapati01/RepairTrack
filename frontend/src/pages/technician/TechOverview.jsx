import { Link } from "react-router-dom";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import { getRepairStats } from "../../utils/staffHelpers";

function TechOverview() {
  const { repairs, loading, error } = useStaffRepairs();
  const stats = getRepairStats(repairs);

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Technician Overview</p>
          <h1>Dashboard</h1>
          <p>Only repairs assigned to you are shown here.</p>
        </div>
        <Link to="/technician-dashboard/repairs" className="staff-btn">
          My Repairs
        </Link>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}

      {loading ? (
        <div className="staff-empty">Loading dashboard...</div>
      ) : (
        <div className="staff-stats-grid">
          <article className="staff-stat-card">
            <span>Assigned Repairs</span>
            <strong>{stats.total}</strong>
          </article>
          <article className="staff-stat-card">
            <span>In Progress</span>
            <strong>{stats.inProgress}</strong>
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
      )}
    </section>
  );
}

export default TechOverview;
