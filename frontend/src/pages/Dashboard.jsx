
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const repairStatuses = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
  "Ready for Pickup",
  "Completed",
];

function Dashboard() {
  const navigate = useNavigate();

  const [repairs, setRepairs] = useState([]);
  const [historyByRepair, setHistoryByRepair] = useState({});
  const [historyErrors, setHistoryErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRepairs = async () => {
      const token = sessionStorage.getItem("repairTrackToken");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/repairs/my-repairs`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("repairTrackToken");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load repairs."
          );
        }

        const repairRecords = data.repairs || [];
        setRepairs(repairRecords);

        // Fetch status history for each repair
        const historyResults = await Promise.all(
          repairRecords.map(async (repair) => {
            try {
              const historyResponse = await fetch(
                `${API_URL}/repairs/${repair._id}/history`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const historyData = await historyResponse.json();

              if (!historyResponse.ok) {
                throw new Error(
                  historyData.message ||
                    "Unable to load repair history."
                );
              }

              return {
                repairId: repair._id,
                history: historyData.history || [],
                error: "",
              };
            } catch (err) {
              return {
                repairId: repair._id,
                history: [],
                error: err.message,
              };
            }
          })
        );

        setHistoryByRepair(
          Object.fromEntries(
            historyResults.map((item) => [
              item.repairId,
              item.history,
            ])
          )
        );

        setHistoryErrors(
          Object.fromEntries(
            historyResults.map((item) => [
              item.repairId,
              item.error,
            ])
          )
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRepairs();
  }, [navigate]);

  // Repair statistics
  const readyCount = repairs.filter(
    (repair) => repair.repairStatus === "Ready for Pickup"
  ).length;

  const completedCount = repairs.filter(
    (repair) => repair.repairStatus === "Completed"
  ).length;

  const activeCount = repairs.filter(
    (repair) =>
      !["Ready for Pickup", "Completed"].includes(
        repair.repairStatus
      )
  ).length;

  // Logout
  const logout = () => {
    sessionStorage.removeItem("repairTrackToken");
    navigate("/login");
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/" className="dashboard-brand">
          RepairTrack
        </Link>

        <div className="dashboard-nav-actions">
          <span>Customer Dashboard</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">CUSTOMER PORTAL</p>
            <h1>My Dashboard</h1>
            <p>
              View and track the progress of your laptop repairs.
            </p>
          </div>

          <Link to="/" className="track-new-button">
            Track a Repair
          </Link>
        </div>

        {loading ? (
          <p className="dashboard-message">
            Loading your repairs...
          </p>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          <>
            {/* Repair Statistics */}
            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Repairs</span>
                <h2>{repairs.length}</h2>
              </div>

              <div className="stat-card">
                <span>In Progress</span>
                <h2>{activeCount}</h2>
              </div>

              <div className="stat-card">
                <span>Ready for Pickup</span>
                <h2>{readyCount}</h2>
              </div>

              <div className="stat-card">
                <span>Completed</span>
                <h2>{completedCount}</h2>
              </div>
            </section>

            {/* Customer Repairs */}
            <section className="repairs-section">
              <h2>My Laptop Repairs</h2>

              {repairs.length === 0 ? (
                <div className="empty-dashboard">
                  <h3>No repairs found</h3>
                  <p>
                    Your registered laptop repairs will appear here.
                  </p>
                  <Link to="/">Track a Repair</Link>
                </div>
              ) : (
                <div className="repair-list">
                  {repairs.map((repair) => {
                    const currentIndex = repairStatuses.indexOf(
                      repair.repairStatus
                    );

                    const history = (
                      historyByRepair[repair._id] || []
                    ).slice().reverse();

                    return (
                      <article
                        className="repair-card"
                        key={repair._id}
                      >
                        {/* Repair Information */}
                        <div className="repair-card-top">
                          <div>
                            <small>REPAIR ID</small>
                            <h3>{repair.repairId}</h3>
                          </div>

                          <span className="status">
                            {repair.repairStatus}
                          </span>
                        </div>

                        <div className="repair-card-details">
                          <p>
                            <strong>Laptop:</strong>{" "}
                            {repair.device
                              ? `${repair.device.brand} ${repair.device.model}`
                              : "Not available"}
                          </p>

                          <p>
                            <strong>Problem:</strong>{" "}
                            {repair.problemDescription}
                          </p>

                          <p>
                            <strong>Received:</strong>{" "}
                            {repair.receivedAt
                              ? new Date(
                                  repair.receivedAt
                                ).toLocaleDateString()
                              : "Not available"}
                          </p>
                        </div>

                        {/* Visual Repair Progress */}
                        <div className="customer-progress-section">
                          <h4>Repair Progress</h4>

                          <div className="customer-progress">
                            {repairStatuses.map((status, index) => {
                              const isCompleted =
                                currentIndex >= 0 &&
                                index < currentIndex;

                              const isCurrent =
                                index === currentIndex;

                              return (
                                <div
                                  key={status}
                                  className={`customer-progress-step ${
                                    isCompleted ? "completed" : ""
                                  } ${
                                    isCurrent ? "current" : ""
                                  }`}
                                >
                                  <span className="progress-dot">
                                    {isCompleted ? "✓" : index + 1}
                                  </span>

                                  <span className="progress-label">
                                    {status}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Repair Status History */}
                        <details className="customer-history">
                          <summary>
                            View Status History ({history.length})
                          </summary>

                          {historyErrors[repair._id] ? (
                            <p className="history-error">
                              Unable to load repair history.
                            </p>
                          ) : history.length === 0 ? (
                            <p>
                              No status updates have been recorded yet.
                            </p>
                          ) : (
                            <div className="customer-history-list">
                              {history.map((entry) => (
                                <div
                                  className="customer-history-item"
                                  key={entry._id}
                                >
                                  <strong>
                                    {entry.previousStatus} →{" "}
                                    {entry.newStatus}
                                  </strong>

                                  <p>
                                    Updated by:{" "}
                                    {entry.updatedBy?.role || "Staff"}
                                  </p>

                                  <small>
                                    {entry.createdAt
                                      ? new Date(
                                          entry.createdAt
                                        ).toLocaleString()
                                      : "Date unavailable"}
                                  </small>
                                </div>
                              ))}
                            </div>
                          )}
                        </details>

                        <Link
                          to="/"
                          state={{ repairId: repair.repairId }}
                          className="repair-view-link"
                        >
                          View Repair Tracking
                        </Link>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
