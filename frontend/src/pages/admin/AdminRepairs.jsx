import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import {
  API_URL,
  formatDate,
  getStatusClass,
  getToken,
  jsonHeaders,
  matchesRepairSearch,
  repairStatuses,
} from "../../utils/staffHelpers";

function AdminRepairs() {
  const { repairs, loading, error, setError, fetchRepairs } = useStaffRepairs();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [technicians, setTechnicians] = useState([]);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [assignDrafts, setAssignDrafts] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [historyByRepair, setHistoryByRepair] = useState({});
  const [updatingId, setUpdatingId] = useState(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadTechnicians = async () => {
      try {
        const response = await fetch(`${API_URL}/users/technicians`, {
          headers: jsonHeaders(),
        });
        const data = await response.json();
        if (response.ok) {
          setTechnicians(data.technicians || []);
        }
      } catch {
        // Keep repairs usable even if technician list fails.
      }
    };

    loadTechnicians();
  }, []);

  const filteredRepairs = repairs.filter((repair) => {
    const matchesStatus = statusFilter
      ? repair.repairStatus === statusFilter
      : true;
    return matchesStatus && matchesRepairSearch(repair, search);
  });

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

  const handleAssign = async (repair) => {
    const technicianId =
      assignDrafts[repair._id] || repair.technician?._id || repair.technician;

    if (!technicianId) {
      setError("Select a technician to assign.");
      return;
    }

    try {
      setUpdatingId(repair._id);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/repairs/${repair._id}/assign`, {
        method: "PATCH",
        headers: jsonHeaders(),
        body: JSON.stringify({ technician: technicianId }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to assign technician.");
      }

      await fetchRepairs();
      setSuccess(
        `Technician assigned to ${repair.repairId} successfully.`
      );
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
          <h1>All Repairs</h1>
          <p>Search, filter, update status, and assign technicians.</p>
        </div>
        <Link to="/admin-dashboard/add-repair" className="staff-btn">
          Add Repair
        </Link>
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
        <select
          className="staff-select staff-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          {repairStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading repairs...</div>
        ) : filteredRepairs.length === 0 ? (
          <div className="staff-empty">No repairs match your filters.</div>
        ) : (
          <div className="staff-card-list" style={{ padding: 16 }}>
            {filteredRepairs.map((repair) => (
              <article key={repair._id} className="staff-repair-card">
                <div className="staff-repair-card-top">
                  <div>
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
                    <span>Laptop</span>
                    <strong>
                      {repair.device
                        ? `${repair.device.brand} ${repair.device.model}`
                        : "N/A"}
                    </strong>
                  </div>
                  <div>
                    <span>Technician</span>
                    <strong>{repair.technician?.name || "Unassigned"}</strong>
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
                    value={
                      statusDrafts[repair._id] ?? repair.repairStatus
                    }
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

                  <select
                    className="staff-select"
                    value={
                      assignDrafts[repair._id] ||
                      repair.technician?._id ||
                      ""
                    }
                    onChange={(event) =>
                      setAssignDrafts((current) => ({
                        ...current,
                        [repair._id]: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select technician</option>
                    {technicians.map((technician) => (
                      <option key={technician.id} value={technician.id}>
                        {technician.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="staff-btn secondary small"
                    disabled={updatingId === repair._id}
                    onClick={() => handleAssign(repair)}
                  >
                    Assign
                  </button>

                  <button
                    type="button"
                    className="staff-btn secondary small"
                    onClick={() => handleToggleDetails(repair)}
                  >
                    {expandedId === repair._id
                      ? "Hide Details"
                      : "View Details"}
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
                              {formatDate(entry.createdAt)}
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

export default AdminRepairs;
