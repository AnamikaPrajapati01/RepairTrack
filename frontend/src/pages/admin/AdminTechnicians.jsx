import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  API_URL,
  authHeaders,
  formatDate,
  jsonHeaders,
} from "../../utils/staffHelpers";

function AdminTechnicians() {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmTech, setConfirmTech] = useState(null);

  const loadTechnicians = useCallback(async () => {
    const response = await fetch(`${API_URL}/users/technicians`, {
      headers: authHeaders(),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load technicians.");
    }

    setTechnicians(data.technicians || []);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadTechnicians();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [loadTechnicians]);

  const handleDeactivate = async (technician) => {
    setError("");
    setSuccess("");
    setUpdatingId(technician.id);

    try {
      const response = await fetch(
        `${API_URL}/users/technicians/${technician.id}/deactivate`,
        {
          method: "PATCH",
          headers: jsonHeaders(),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to deactivate technician.");
      }

      setSuccess(data.message || "Technician deactivated successfully.");
      setConfirmTech(null);
      await loadTechnicians();
    } catch (err) {
      setError(err.message);
      setConfirmTech(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReactivate = async (technician) => {
    setError("");
    setSuccess("");
    setUpdatingId(technician.id);

    try {
      const response = await fetch(
        `${API_URL}/users/technicians/${technician.id}/reactivate`,
        {
          method: "PATCH",
          headers: jsonHeaders(),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reactivate technician.");
      }

      setSuccess(data.message || "Technician reactivated successfully.");
      await loadTechnicians();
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
          <h1>Technicians</h1>
          <p>Review technician accounts and assigned repair counts.</p>
        </div>
        <Link to="/admin-dashboard/add-technician" className="staff-btn">
          Add Technician
        </Link>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      {confirmTech ? (
        <div className="staff-alert error" role="dialog" aria-modal="true">
          <strong>
            Deactivate {confirmTech.name}?
          </strong>
          <p style={{ margin: "8px 0 12px" }}>
            This soft-deactivates the account. Existing repairs and status
            history stay preserved. The technician will not be able to sign in
            until reactivated.
          </p>
          <div className="staff-inline-actions">
            <button
              type="button"
              className="staff-btn small"
              disabled={updatingId === confirmTech.id}
              onClick={() => handleDeactivate(confirmTech)}
            >
              {updatingId === confirmTech.id
                ? "Deactivating..."
                : "Confirm Deactivate"}
            </button>
            <button
              type="button"
              className="staff-btn secondary small"
              disabled={updatingId === confirmTech.id}
              onClick={() => setConfirmTech(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading technicians...</div>
        ) : technicians.length === 0 ? (
          <div className="staff-empty">No technicians yet.</div>
        ) : (
          <div className="staff-table-wrap">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Assigned Repairs</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {technicians.map((technician) => {
                  const activeCount = technician.activeAssignedRepairs || 0;
                  const canDeactivate =
                    technician.isActive && activeCount === 0;

                  return (
                    <tr key={technician.id}>
                      <td>
                        <strong>{technician.name}</strong>
                      </td>
                      <td>{technician.email}</td>
                      <td>{technician.phone || "—"}</td>
                      <td>
                        <span
                          className={`staff-status-badge ${
                            technician.isActive ? "ready" : "default"
                          }`}
                        >
                          {technician.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        {technician.assignedRepairs || 0}
                        {activeCount > 0 ? (
                          <div className="staff-muted">
                            {activeCount} active
                          </div>
                        ) : null}
                      </td>
                      <td>{formatDate(technician.createdAt)}</td>
                      <td>
                        {technician.isActive ? (
                          <button
                            type="button"
                            className="staff-btn secondary small"
                            disabled={
                              updatingId === technician.id || !canDeactivate
                            }
                            title={
                              canDeactivate
                                ? "Deactivate technician"
                                : "Reassign active repairs before deactivating"
                            }
                            onClick={() => {
                              setError("");
                              setSuccess("");
                              if (!canDeactivate) {
                                setError(
                                  `${technician.name} still has ${activeCount} active assigned repair${
                                    activeCount === 1 ? "" : "s"
                                  }. Reassign those repairs first.`
                                );
                                return;
                              }
                              setConfirmTech(technician);
                            }}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="staff-btn small"
                            disabled={updatingId === technician.id}
                            onClick={() => handleReactivate(technician)}
                          >
                            {updatingId === technician.id
                              ? "Reactivating..."
                              : "Reactivate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminTechnicians;
