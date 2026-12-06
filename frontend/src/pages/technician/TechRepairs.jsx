import { useEffect, useMemo, useState } from "react";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import {
  ACTIVE_STATUSES,
  API_URL,
  formatDate,
  formatDateTime,
  formatDurationDays,
  formatEstimationSource,
  getStatusClass,
  getToken,
  jsonHeaders,
  repairStatuses,
} from "../../utils/staffHelpers";

const emptyEdit = {
  problemDescription: "",
  diagnosis: "",
  repairCost: "",
  estimatedDuration: "",
  actualDuration: "",
};

function TechRepairs({
  title = "My Repairs",
  subtitle = "Assigned repairs you can update.",
  mode = "all",
}) {
  const initialStatus = useMemo(() => {
    if (mode === "ready") return "Ready for Pickup";
    if (mode === "completed") return "Completed";
    if (mode === "in-progress") return ACTIVE_STATUSES.join(",");
    return "";
  }, [mode]);

  const {
    repairs,
    loading,
    error,
    setError,
    fetchRepairs,
    page,
    setPage,
    search,
    setSearch,
    status,
    setStatus,
    total,
    totalPages,
  } = useStaffRepairs({ limit: 10, status: initialStatus });

  const [searchDraft, setSearchDraft] = useState("");
  const [statusDrafts, setStatusDrafts] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [historyByRepair, setHistoryByRepair] = useState({});
  const [updatingId, setUpdatingId] = useState(null);
  const [success, setSuccess] = useState("");
  const [editingRepair, setEditingRepair] = useState(null);
  const [editForm, setEditForm] = useState(emptyEdit);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    setPage(1);
    setStatus(initialStatus);
  }, [initialStatus, setPage, setStatus]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  };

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

  const openEdit = (repair) => {
    setEditingRepair(repair);
    setEditForm({
      problemDescription: repair.problemDescription || "",
      diagnosis: repair.diagnosis || "",
      repairCost:
        repair.repairCost === undefined || repair.repairCost === null
          ? ""
          : String(repair.repairCost),
      estimatedDuration:
        repair.estimatedDuration === undefined ||
        repair.estimatedDuration === null
          ? ""
          : String(repair.estimatedDuration),
      actualDuration:
        repair.actualDuration === undefined || repair.actualDuration === null
          ? ""
          : String(repair.actualDuration),
    });
  };

  const handleEditSave = async (event) => {
    event.preventDefault();
    if (!editingRepair) return;

    try {
      setUpdatingId(editingRepair._id);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/repairs/${editingRepair._id}`, {
        method: "PATCH",
        headers: jsonHeaders(),
        body: JSON.stringify({
          problemDescription: editForm.problemDescription,
          diagnosis: editForm.diagnosis,
          repairCost:
            editForm.repairCost === "" ? 0 : Number(editForm.repairCost),
          estimatedDuration:
            editForm.estimatedDuration === ""
              ? null
              : Number(editForm.estimatedDuration),
          actualDuration:
            editForm.actualDuration === ""
              ? null
              : Number(editForm.actualDuration),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update repair.");
      }

      setEditingRepair(null);
      await fetchRepairs();
      setSuccess(`Repair ${editingRepair.repairId} updated.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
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
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      <form className="staff-toolbar" onSubmit={applySearch}>
        <input
          className="staff-search"
          type="search"
          placeholder="Search Repair ID, customer, phone, laptop"
          value={searchDraft}
          onChange={(event) => setSearchDraft(event.target.value)}
        />
        {mode === "all" ? (
          <select
            className="staff-select staff-filter"
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
          >
            <option value="">All statuses</option>
            {repairStatuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        ) : null}
        <button type="submit" className="staff-btn secondary small">
          Search
        </button>
      </form>

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading repairs...</div>
        ) : repairs.length === 0 ? (
          <div className="staff-empty">No repairs in this view.</div>
        ) : (
          <div className="staff-card-list" style={{ padding: 16 }}>
            {repairs.map((repair) => (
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
                    <span>Issue Category</span>
                    <strong>{repair.issueCategory || "—"}</strong>
                  </div>
                  <div>
                    <span>Problem</span>
                    <strong>{repair.problemDescription || "N/A"}</strong>
                  </div>
                  <div>
                    <span>Diagnosis</span>
                    <strong>{repair.diagnosis || "—"}</strong>
                  </div>
                  <div>
                    <span>Cost</span>
                    <strong>
                      {repair.repairCost != null ? repair.repairCost : "—"}
                    </strong>
                  </div>
                  <div>
                    <span>Est. Duration</span>
                    <strong>
                      {formatDurationDays(repair.estimatedDurationDays)}
                    </strong>
                  </div>
                  <div>
                    <span>Est. Completion</span>
                    <strong>
                      {formatDate(repair.estimatedCompletionDate)}
                    </strong>
                  </div>
                  <div>
                    <span>Estimate Source</span>
                    <strong>
                      {formatEstimationSource(repair.estimationSource)}
                    </strong>
                  </div>
                </div>

                <div className="staff-inline-actions">
                  {repair.repairStatus !== "Completed" ? (
                    <>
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
                        {repairStatuses.map((item) => (
                          <option key={item} value={item}>
                            {item}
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
                        onClick={() => openEdit(repair)}
                      >
                        Edit
                      </button>
                    </>
                  ) : null}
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

        <div className="staff-pagination">
          <span>
            Page {page} of {totalPages} · {total} repairs
          </span>
          <div className="staff-pagination-actions">
            <button
              type="button"
              className="staff-btn secondary small"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="staff-btn secondary small"
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {editingRepair ? (
        <div className="staff-modal-backdrop" role="presentation">
          <div
            className="staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tech-edit-repair-title"
          >
            <div className="staff-modal-header">
              <h2 id="tech-edit-repair-title">
                Edit {editingRepair.repairId}
              </h2>
              <button
                type="button"
                className="staff-btn secondary small"
                onClick={() => setEditingRepair(null)}
              >
                Close
              </button>
            </div>
            <form className="staff-form-grid" onSubmit={handleEditSave}>
              <div className="staff-field full">
                <label>Problem Description</label>
                <textarea
                  className="staff-textarea"
                  value={editForm.problemDescription}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      problemDescription: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="staff-field full">
                <label>Diagnosis</label>
                <textarea
                  className="staff-textarea"
                  value={editForm.diagnosis}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      diagnosis: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="staff-field">
                <label>Repair Cost</label>
                <input
                  className="staff-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.repairCost}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      repairCost: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="staff-field">
                <label>Estimated Duration (hours)</label>
                <input
                  className="staff-input"
                  type="number"
                  min="0"
                  step="0.5"
                  value={editForm.estimatedDuration}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      estimatedDuration: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="staff-field">
                <label>Actual Duration (hours)</label>
                <input
                  className="staff-input"
                  type="number"
                  min="0"
                  step="0.5"
                  value={editForm.actualDuration}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      actualDuration: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="staff-field full staff-modal-actions">
                <button
                  type="button"
                  className="staff-btn secondary"
                  onClick={() => setEditingRepair(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="staff-btn"
                  disabled={updatingId === editingRepair._id}
                >
                  {updatingId === editingRepair._id ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default TechRepairs;
