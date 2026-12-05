import { useEffect, useState } from "react";
import useStaffRepairs from "../../hooks/useStaffRepairs";
import {
  API_URL,
  formatDate,
  formatDateTime,
  getStatusClass,
  jsonHeaders,
} from "../../utils/staffHelpers";

function AdminArchivedRepairs() {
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
    total,
    totalPages,
  } = useStaffRepairs({ archived: true, limit: 10 });

  const [searchDraft, setSearchDraft] = useState("");
  const [restoringId, setRestoringId] = useState(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  };

  const handleRestore = async (repair) => {
    try {
      setRestoringId(repair._id);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/repairs/${repair._id}/restore`, {
        method: "PATCH",
        headers: jsonHeaders(),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to restore repair.");
      }

      await fetchRepairs();
      setSuccess(`Repair ${repair.repairId} restored.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <h1>Archived Repairs</h1>
          <p>Restore soft-archived repairs. History remains preserved.</p>
        </div>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}
      {success ? <div className="staff-alert success">{success}</div> : null}

      <form className="staff-toolbar" onSubmit={applySearch}>
        <input
          className="staff-search"
          type="search"
          placeholder="Search archived Repair ID, customer, phone, laptop"
          value={searchDraft}
          onChange={(event) => setSearchDraft(event.target.value)}
        />
        <button type="submit" className="staff-btn secondary small">
          Search
        </button>
      </form>

      <div className="staff-panel">
        {loading ? (
          <div className="staff-empty">Loading archived repairs...</div>
        ) : repairs.length === 0 ? (
          <div className="staff-empty">No archived repairs found.</div>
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
                    <span>Archived</span>
                    <strong>{formatDateTime(repair.deletedAt)}</strong>
                  </div>
                  <div>
                    <span>Archived By</span>
                    <strong>{repair.deletedBy?.name || "Admin"}</strong>
                  </div>
                  <div>
                    <span>Problem</span>
                    <strong>{repair.problemDescription || "N/A"}</strong>
                  </div>
                </div>

                <div className="staff-inline-actions">
                  <button
                    type="button"
                    className="staff-btn small"
                    disabled={restoringId === repair._id}
                    onClick={() => handleRestore(repair)}
                  >
                    {restoringId === repair._id ? "Restoring..." : "Restore"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="staff-pagination">
          <span>
            Page {page} of {totalPages} · {total} archived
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
    </section>
  );
}

export default AdminArchivedRepairs;
