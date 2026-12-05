import { Link } from "react-router-dom";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import { getRepairStats, getStatusClass } from "../../utils/staffHelpers";

function TechOverview() {
  const { repairs, loading, error, total } = useStaffRepairs({ limit: 100 });
  const stats = { ...getRepairStats(repairs), total };
  const recentRepairs = repairs.slice(0, 8);

  return (
    <section>
      <div className="staff-page-header">
        <h1>Dashboard Overview</h1>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}

      {loading ? (
        <div className="staff-empty">Loading dashboard...</div>
      ) : (
        <>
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

          <div className="staff-panel">
            <div className="staff-panel-header">
              <h2>My Assigned Repairs</h2>
              <Link
                to="/technician-dashboard/repairs"
                className="staff-btn secondary small"
              >
                View all
              </Link>
            </div>

            {recentRepairs.length === 0 ? (
              <div className="staff-empty">No assigned repairs yet.</div>
            ) : (
              <div className="staff-table-wrap">
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>Repair ID</th>
                      <th>Customer</th>
                      <th>Device</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRepairs.map((repair) => (
                      <tr key={repair._id}>
                        <td>
                          <Link to="/technician-dashboard/repairs">
                            {repair.repairId}
                          </Link>
                        </td>
                        <td>{repair.customer?.name || "N/A"}</td>
                        <td>
                          {repair.device
                            ? `${repair.device.brand} ${repair.device.model}`
                            : "N/A"}
                        </td>
                        <td>
                          <span
                            className={`staff-status-badge ${getStatusClass(
                              repair.repairStatus
                            )}`}
                          >
                            {repair.repairStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default TechOverview;
