import { useState } from "react";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import {
  ACTIVE_STATUSES,
  API_URL,
  formatDate,
  formatDateTime,
  getStatusClass,
  getToken,
  jsonHeaders,
  matchesRepairSearch,
  repairStatuses,
} from "../../utils/staffHelpers";

function TechRepairs({
  title = "My Repairs",
  subtitle = "Assigned repairs you can update.",
  mode = "all",
}) {
  const { repairs, loading, error, setError, fetchRepairs } = useStaffRepairs();
  const [search, setSearch] = useState("");
  const [statusDrafts, setStatusDrafts] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [historyByRepair, setHistoryByRepair] = useState({});
  const [updatingId, setUpdatingId] = useState(null);
  const [success, setSuccess] = useState("");

  const scopedRepairs = repairs.filter((repair) => {
    if (mode === "in-progress") {
      return ACTIVE_STATUSES.includes(repair.repairStatus);
    }
    if (mode === "ready") {
      return repair.repairStatus === "Ready for Pickup";
    }
    if (mode === "completed") {
      return repair.repairStatus === "Completed";
    }
    return true;
  });

  const filteredRepairs = scopedRepairs.filter((repair) =>
    matchesRepairSearch(repair, search)
  );

  const loadHistory = async (repairId) => {
    if (historyByRepair[repairId]) return;

    const response = await fetch(`${API_URL}/repairs/${repairId}/history`, {
      headers: jsonHeaders(),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load history.");
    }

    setHistoryByRepair((current) => ({
      ...current,
      [repairId]: data.history || [],
    }));
  };

  const handleToggleDetails = async (repair) => {
    if (expandedId === repair._id) {
      setExpandedId(null);
      return;
    }

    try {
      setError("");
      await loadHistory(repair._id);
      setExpandedId(repair._id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusUpdate = async (repair) => {
    const token = getToken();
    const newStatus = statusDrafts[repair._id] ?? repair.repairStatus;

    if (newStatus === repair.repairStatus) {
      setError("Please select a different repair status.");
      setSuccess("");
      return;
    }

    try {
      setUpdatingId(repair._id);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/repairs/${repair._id}/status`, {
        method: "PATCH",
        headers: jsonHeaders(token),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status.");
      }

      await fetchRepairs();
      setHistoryByRepair((current) => {
        const next = { ...current };
        delete next[repair._id];
        return next;
      });
      setSuccess(`Repair ${repair.repairId} updated to "${newStatus}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Assigned Work</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      <div className="staff-toolbar">
        <input
          className="staff-search"
          type="search"
          placeholder="Search Repair ID, customer, phone, laptop"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading repairs...</div>
        ) : filteredRepairs.length === 0 ? (
          <div className="staff-empty">No repairs in this view.</div>
        ) : (
          <div className="staff-card-list" style={{ padding: 16 }}>
            {filteredRepairs.map((repair) => (
              <article key={repair._id} className="staff-repair-card">
                <div className="staff-repair-card-top">
                  <div>
                    <span className="staff-eyebrow">Repair ID</span>
                    <h3>{repair.repairId}</h3>
                  </div>
                  <span
                    className={`staff-status-badge ${getStatusClass(
                      repair.repairStatus
                    )}`}
                  >
                    {repair.repairStatus}
                  </span>
                </div>

                <div className="staff-repair-meta">
                  <div>
                    <span>Customer</span>
                    <strong>{repair.customer?.name || "N/A"}</strong>
                  </div>
                  <div>
                    <span>Phone</span>
                    <strong>{repair.customer?.phone || "N/A"}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{repair.customer?.email || "N/A"}</strong>
                  </div>
                  <div>
                    <span>Laptop</span>
                    <strong>
                      {repair.device
                        ? `${repair.device.brand} ${repair.device.model}`
                        : "N/A"}
                    </strong>
                  </div>
                  <div>
                    <span>Serial</span>
                    <strong>{repair.device?.serialNumber || "—"}</strong>
                  </div>
                  <div>
                    <span>Received</span>
                    <strong>{formatDate(repair.receivedAt)}</strong>
                  </div>
                  <div>
                    <span>Problem</span>
                    <strong>{repair.problemDescription || "N/A"}</strong>
                  </div>
                </div>

                <div className="staff-inline-actions">
                  <select
                    className="staff-select"
                    value={statusDrafts[repair._id] ?? repair.repairStatus}
                    onChange={(event) =>
                      setStatusDrafts((current) => ({
                        ...current,
                        [repair._id]: event.target.value,
                      }))
                    }
                  >
                    {repairStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="staff-btn small"
                    disabled={updatingId === repair._id}
                    onClick={() => handleStatusUpdate(repair)}
                  >
                    Update Status
                  </button>
                  <button
                    type="button"
                    className="staff-btn secondary small"
                    onClick={() => handleToggleDetails(repair)}
                  >
                    {expandedId === repair._id
                      ? "Hide History"
                      : "View History"}
                  </button>
                </div>

                {expandedId === repair._id ? (
                  <div className="staff-history-list">
                    {(historyByRepair[repair._id] || []).length === 0 ? (
                      <p className="staff-muted">No status history yet.</p>
                    ) : (
                      [...(historyByRepair[repair._id] || [])]
                        .reverse()
                        .map((entry) => (
                          <div
                            className="staff-history-item"
                            key={entry._id}
                          >
                            <strong>
                              {entry.previousStatus} → {entry.newStatus}
                            </strong>
                            <small>
                              {entry.updatedBy?.name || "Staff"} ·{" "}
                              {formatDateTime(entry.createdAt)}
                            </small>
                          </div>
                        ))
                    )}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default TechRepairs;
