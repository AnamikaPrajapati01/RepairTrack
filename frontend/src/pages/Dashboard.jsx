
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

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

function getStatusClass(status) {
  const statusClasses = {
    Received: "received",
    Diagnosing: "diagnosing",
    "Waiting for Parts": "waiting",
    Repairing: "repairing",
    Testing: "testing",
    "Ready for Pickup": "ready",
    Completed: "completed",
  };

  return statusClasses[status] || "default";
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatHistoryTime(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const HISTORY_PREVIEW_COUNT = 3;

function Dashboard() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("");
  const [repairs, setRepairs] = useState([]);
  const [search, setSearch] = useState("");
  const [historyByRepair, setHistoryByRepair] = useState({});
  const [historyErrors, setHistoryErrors] = useState({});
  const [expandedHistory, setExpandedHistory] = useState({});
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
        const meResponse = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const meData = await meResponse.json();

        if (meResponse.status === 401 || meResponse.status === 403) {
          sessionStorage.removeItem("repairTrackToken");
          navigate("/login");
          return;
        }

        if (meResponse.ok) {
          setUserName(meData.user?.name || "");
        }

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
          throw new Error(data.message || "Failed to load repairs.");
        }

        const repairRecords = data.repairs || [];
        setRepairs(repairRecords);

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
                  historyData.message || "Unable to load repair history."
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

  const searchValue = search.trim().toLowerCase();
  const filteredRepairs = repairs.filter((repair) => {
    if (!searchValue) return true;

    return [
      repair.repairId,
      repair.repairStatus,
      repair.problemDescription,
      repair.device?.brand,
      repair.device?.model,
      repair.device?.serialNumber,
      repair.technician?.name,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  const logout = () => {
    sessionStorage.removeItem("repairTrackToken");
    window.dispatchEvent(new Event("repairtrack-auth-changed"));
    navigate("/login");
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">R</span>
          <span>RepairTrack</span>
        </Link>

        <div className="dashboard-nav-actions">
          <span className="dashboard-portal-label">
            {userName || "Customer"}
          </span>

          <button onClick={logout} className="dashboard-logout">
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">CUSTOMER DASHBOARD</p>
            <h1>
              {userName
                ? `Welcome, ${userName}`
                : "Welcome to Your Dashboard"}
            </h1>
            <p>
              Keep track of your laptop repairs and stay updated
              on their progress.
            </p>
          </div>

          <div className="dashboard-search-wrap">
            <input
              type="search"
              className="dashboard-search"
              placeholder="Search by Repair ID, laptop, status..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search your repairs"
            />
          </div>
        </div>

        {loading ? (
          <div className="dashboard-message">
            <p>Loading your repair information...</p>
          </div>
        ) : error ? (
          <div className="dashboard-error">
            <strong>Unable to load your dashboard</strong>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-card-top">
                  <span>Total Repairs</span>
                  <span className="stat-icon">▣</span>
                </div>
                <h2>{repairs.length}</h2>
                <p>All registered repairs</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-top">
                  <span>In Progress</span>
                  <span className="stat-icon">◷</span>
                </div>
                <h2>{activeCount}</h2>
                <p>Currently being handled</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-top">
                  <span>Ready for Pickup</span>
                  <span className="stat-icon">✓</span>
                </div>
                <h2>{readyCount}</h2>
                <p>Repairs ready to collect</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-top">
                  <span>Completed</span>
                  <span className="stat-icon">★</span>
                </div>
                <h2>{completedCount}</h2>
                <p>Successfully completed</p>
              </article>
            </section>

            <section className="repairs-section">
              <div className="repairs-section-heading">
                <div>
                  <p className="eyebrow">YOUR SERVICE RECORDS</p>
                  <h2>My Laptop Repairs</h2>
                  <p>
                    Review repair details, current status, and updates
                    from the repair team.
                  </p>
                </div>

                <span className="repair-count">
                  {filteredRepairs.length}{" "}
                  {filteredRepairs.length === 1 ? "Repair" : "Repairs"}
                  {searchValue
                    ? ` of ${repairs.length}`
                    : ""}
                </span>
              </div>

              {repairs.length === 0 ? (
                <div className="empty-dashboard">
                  <div className="empty-dashboard-icon">⌕</div>
                  <h3>No repairs found</h3>
                  <p>
                    You do not have any registered laptop repairs yet.
                    Your repair records will appear here.
                  </p>
                </div>
              ) : filteredRepairs.length === 0 ? (
                <div className="empty-dashboard">
                  <div className="empty-dashboard-icon">⌕</div>
                  <h3>No matching repairs</h3>
                  <p>
                    No repairs match “{search.trim()}”. Try a different
                    Repair ID, laptop name, or status.
                  </p>
                </div>
              ) : (
                <div className="repair-list">
                  {filteredRepairs.map((repair) => {
                    const currentIndex = repairStatuses.indexOf(
                      repair.repairStatus
                    );

                    const history = (
                      historyByRepair[repair._id] || []
                    )
                      .slice()
                      .reverse();
                    const isHistoryExpanded =
                      !!expandedHistory[repair._id];
                    const visibleHistory = isHistoryExpanded
                      ? history
                      : history.slice(0, HISTORY_PREVIEW_COUNT);
                    const hiddenHistoryCount = Math.max(
                      0,
                      history.length - HISTORY_PREVIEW_COUNT
                    );

                    return (
                      <article className="repair-card" key={repair._id}>
                        <div className="repair-card-top">
                          <div>
                            <small className="repair-id-label">
                              REPAIR REFERENCE
                            </small>
                            <h3>{repair.repairId}</h3>
                          </div>

                          <span
                            className={`status-badge ${getStatusClass(
                              repair.repairStatus
                            )}`}
                          >
                            {repair.repairStatus}
                          </span>
                        </div>

                        <div className="repair-card-details">
                          <div className="repair-detail-item">
                            <span>Laptop</span>
                            <strong>
                              {repair.device
                                ? `${repair.device.brand} ${repair.device.model}`
                                : "Not available"}
                            </strong>
                          </div>

                          <div className="repair-detail-item">
                            <span>Date Received</span>
                            <strong>{formatDate(repair.receivedAt)}</strong>
                          </div>

                          <div className="repair-detail-item">
                            <span>Issue Category</span>
                            <strong>
                              {repair.issueCategory || "Not available"}
                            </strong>
                          </div>

                          <div className="repair-detail-item">
                            <span>Estimated Completion</span>
                            <strong>
                              {formatDate(repair.estimatedCompletionDate)}
                            </strong>
                            <small className="estimate-note">
                              Estimate only — may change if parts are delayed
                              or diagnosis changes.
                            </small>
                          </div>

                          <div className="repair-detail-item repair-detail-problem">
                            <span>Reported Problem</span>
                            <strong>
                              {repair.problemDescription || "Not available"}
                            </strong>
                          </div>
                        </div>

                        <div className="customer-progress-section">
                          <div className="progress-heading">
                            <h4>Repair Progress</h4>
                            <span>
                              {currentIndex >= 0
                                ? `${currentIndex + 1} of ${repairStatuses.length} stages`
                                : "Status update pending"}
                            </span>
                          </div>

                          <div className="customer-progress">
                            {repairStatuses.map((status, index) => {
                              const isCompleted =
                                currentIndex >= 0 &&
                                index < currentIndex;

                              const isCurrent = index === currentIndex;

                              return (
                                <div
                                  key={status}
                                  className={`customer-progress-step ${
                                    isCompleted ? "completed" : ""
                                  } ${isCurrent ? "current" : ""}`}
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

                        <details className="customer-history">
                          <summary>
                            <span>
                              Status History ({history.length})
                            </span>
                            <span className="history-summary-hint">
                              Latest first
                            </span>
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
                            <div className="customer-history-panel">
                              <div
                                className={`customer-history-list${
                                  isHistoryExpanded && history.length > 4
                                    ? " is-scrollable"
                                    : ""
                                }`}
                              >
                                {visibleHistory.map((entry, index) => (
                                  <div
                                    className={`customer-history-item${
                                      index === 0 ? " is-latest" : ""
                                    }`}
                                    key={entry._id}
                                  >
                                    <div className="history-item-main">
                                      <div className="history-item-status">
                                        <span
                                          className={`history-status-chip ${getStatusClass(
                                            entry.newStatus
                                          )}`}
                                        >
                                          {entry.newStatus}
                                        </span>
                                        {index === 0 ? (
                                          <span className="history-latest-tag">
                                            Latest
                                          </span>
                                        ) : null}
                                      </div>
                                      <time
                                        className="history-item-time"
                                        dateTime={
                                          entry.createdAt || undefined
                                        }
                                      >
                                        {formatHistoryTime(entry.createdAt)}
                                      </time>
                                    </div>

                                    <p className="history-item-meta">
                                      From {entry.previousStatus || "—"}
                                      {" · "}
                                      Updated by{" "}
                                      {entry.updatedBy?.role || "Staff"}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {hiddenHistoryCount > 0 ? (
                                <button
                                  type="button"
                                  className="history-toggle"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    setExpandedHistory((current) => ({
                                      ...current,
                                      [repair._id]: !isHistoryExpanded,
                                    }));
                                  }}
                                >
                                  {isHistoryExpanded
                                    ? "Show less"
                                    : `Show ${hiddenHistoryCount} earlier update${
                                        hiddenHistoryCount === 1 ? "" : "s"
                                      }`}
                                </button>
                              ) : null}
                            </div>
                          )}
                        </details>

                        <div className="repair-card-footer">
                          <Link
                            to="/track"
                            state={{ repairId: repair.repairId }}
                            className="repair-view-link"
                          >
                            View Tracking →
                          </Link>
                        </div>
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
