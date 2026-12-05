import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  API_URL,
  authHeaders,
  formatDate,
  getStatusClass,
  jsonHeaders,
} from "../../utils/staffHelpers";

function AdminTechnicians() {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [reassigningId, setReassigningId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmTech, setConfirmTech] = useState(null);
  const [manageTech, setManageTech] = useState(null);
  const [activeRepairs, setActiveRepairs] = useState([]);
  const [assignDrafts, setAssignDrafts] = useState({});
  const [loadingRepairs, setLoadingRepairs] = useState(false);

  const loadTechnicians = useCallback(async () => {
    const response = await fetch(`${API_URL}/users/technicians`, {
      headers: authHeaders(),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load technicians.");
    }

    setTechnicians(data.technicians || []);
    return data.technicians || [];
  }, []);

  const loadActiveRepairsForTechnician = useCallback(async (technicianId) => {
    const response = await fetch(`${API_URL}/repairs`, {
      headers: authHeaders(),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load assigned repairs.");
    }

    const repairs = (data.repairs || []).filter((repair) => {
      const assignedId =
        repair.technician?._id || repair.technician?.id || repair.technician;
      return (
        String(assignedId) === String(technicianId) &&
        repair.repairStatus !== "Completed"
      );
    });

    setActiveRepairs(repairs);
    setAssignDrafts({});
    return repairs;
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

  const otherActiveTechnicians = useMemo(() => {
    if (!manageTech) return [];
    return technicians.filter(
      (technician) =>
        technician.isActive && String(technician.id) !== String(manageTech.id)
    );
  }, [technicians, manageTech]);

  const openDeactivateFlow = async (technician) => {
    setError("");
    setSuccess("");
    setConfirmTech(null);

    const activeCount = technician.activeAssignedRepairs || 0;

    if (activeCount === 0) {
      setManageTech(null);
      setActiveRepairs([]);
      setConfirmTech(technician);
      return;
    }

    setManageTech(technician);
    setLoadingRepairs(true);

    try {
      await loadActiveRepairsForTechnician(technician.id);
    } catch (err) {
      setError(err.message);
      setManageTech(null);
    } finally {
      setLoadingRepairs(false);
    }
  };

  const handleReassignRepair = async (repair) => {
    const nextTechnicianId = assignDrafts[repair._id];

    if (!nextTechnicianId) {
      setError("Select another active technician before reassigning.");
      return;
    }

    setError("");
    setSuccess("");
    setReassigningId(repair._id);

    try {
      const response = await fetch(`${API_URL}/repairs/${repair._id}/assign`, {
        method: "PATCH",
        headers: jsonHeaders(),
        body: JSON.stringify({ technician: nextTechnicianId }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reassign repair.");
      }

      const updatedList = await loadTechnicians();
      const refreshedTech =
        updatedList.find((item) => String(item.id) === String(manageTech.id)) ||
        manageTech;

      setManageTech(refreshedTech);
      const remaining = await loadActiveRepairsForTechnician(manageTech.id);

      setSuccess(
        `Repair ${repair.repairId} reassigned successfully.`
      );

      if (remaining.length === 0) {
        setSuccess(
          `All active repairs for ${manageTech.name} have been reassigned. You can deactivate the account now.`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setReassigningId(null);
    }
  };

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
      setManageTech(null);
      setActiveRepairs([]);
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

  const manageActiveCount = manageTech
    ? manageTech.activeAssignedRepairs || activeRepairs.length
    : 0;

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

      {manageTech ? (
        <div className="staff-panel" style={{ marginBottom: 16 }}>
          <div className="staff-panel-header">
            <div>
              <h2>Cannot deactivate {manageTech.name} yet</h2>
              <p className="staff-muted" style={{ marginTop: 4 }}>
                This technician still has {manageActiveCount} active assigned
                repair{manageActiveCount === 1 ? "" : "s"}. Reassign each one
                to another active technician first.
              </p>
            </div>
            <button
              type="button"
              className="staff-btn secondary small"
              onClick={() => {
                setManageTech(null);
                setActiveRepairs([]);
                setAssignDrafts({});
              }}
            >
              Close
            </button>
          </div>

          {loadingRepairs ? (
            <div className="staff-empty">Loading active repairs...</div>
          ) : activeRepairs.length === 0 ? (
            <div style={{ padding: 16 }}>
              <p className="staff-muted" style={{ marginBottom: 12 }}>
                All active repairs have been reassigned. You can deactivate this
                technician now.
              </p>
              <button
                type="button"
                className="staff-btn small"
                onClick={() => {
                  setConfirmTech(manageTech);
                }}
              >
                Continue to Deactivate
              </button>
            </div>
          ) : (
            <div className="staff-table-wrap">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Repair ID</th>
                    <th>Customer</th>
                    <th>Device</th>
                    <th>Status</th>
                    <th>Reassign To</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRepairs.map((repair) => (
                    <tr key={repair._id}>
                      <td>
                        <strong>{repair.repairId}</strong>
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
                      <td>
                        <select
                          className="staff-select"
                          value={assignDrafts[repair._id] || ""}
                          onChange={(event) =>
                            setAssignDrafts((current) => ({
                              ...current,
                              [repair._id]: event.target.value,
                            }))
                          }
                        >
                          <option value="">Select technician</option>
                          {otherActiveTechnicians.map((technician) => (
                            <option key={technician.id} value={technician.id}>
                              {technician.name}
                            </option>
                          ))}
                        </select>
                        {otherActiveTechnicians.length === 0 ? (
                          <div className="staff-muted">
                            No other active technicians available.
                          </div>
                        ) : null}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="staff-btn small"
                          disabled={
                            reassigningId === repair._id ||
                            otherActiveTechnicians.length === 0
                          }
                          onClick={() => handleReassignRepair(repair)}
                        >
                          {reassigningId === repair._id
                            ? "Reassigning..."
                            : "Reassign"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {confirmTech ? (
        <div className="staff-alert error" role="dialog" aria-modal="true">
          <strong>Deactivate {confirmTech.name}?</strong>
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
                            disabled={updatingId === technician.id}
                            onClick={() => openDeactivateFlow(technician)}
                          >
                            {activeCount > 0
                              ? "Manage & Deactivate"
                              : "Deactivate"}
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
