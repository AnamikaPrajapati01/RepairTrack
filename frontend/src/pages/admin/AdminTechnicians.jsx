import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, authHeaders, formatDate } from "../../utils/staffHelpers";

function AdminTechnicians() {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${API_URL}/users/technicians`, {
          headers: authHeaders(),
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load technicians.");
        }

        setTechnicians(data.technicians || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <section>
      <div className="staff-page-header">
        <div>
          <p className="staff-eyebrow">Staff Accounts</p>
          <h1>Technicians</h1>
          <p>Review technician accounts and assigned repair counts.</p>
        </div>
        <Link to="/admin-dashboard/add-technician" className="staff-btn">
          Add Technician
        </Link>
      </div>

      {error ? <div className="staff-alert error">{error}</div> : null}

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
                </tr>
              </thead>
              <tbody>
                {technicians.map((technician) => (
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
                    <td>{technician.assignedRepairs || 0}</td>
                    <td>{formatDate(technician.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminTechnicians;
