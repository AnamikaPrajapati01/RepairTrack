
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import "./StaffDashboard.css";

const repairStatuses = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
  "Ready for Pickup",
  "Completed",
];

function StaffDashboard() {
  const navigate = useNavigate();

  const [repairs, setRepairs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [user, setUser] = useState(null);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const fetchRepairs = async (token) => {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/repairs`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load repairs.");
    }

    setRepairs(data.repairs || []);
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const token = sessionStorage.getItem("repairTrackToken");

        if (!token) {
          navigate("/login");
          return;
        }

        const userResponse = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const userData = await userResponse.json();

        if (!userResponse.ok) {
          sessionStorage.removeItem("repairTrackToken");
          navigate("/login");
          return;
        }

        const loggedInUser = userData.user;

        if (
          !loggedInUser ||
          !["admin", "technician"].includes(loggedInUser.role)
        ) {
          navigate("/dashboard");
          return;
        }

        setUser(loggedInUser);
        await fetchRepairs(token);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, [navigate]);

  // Dashboard statistics
  const totalRepairs = repairs.length;

  const completedRepairs = repairs.filter(
    (repair) => repair.repairStatus === "Completed"
  ).length;

  const readyRepairs = repairs.filter(
    (repair) => repair.repairStatus === "Ready for Pickup"
  ).length;

  const activeRepairs = repairs.filter(
    (repair) =>
      !["Completed", "Ready for Pickup"].includes(
        repair.repairStatus
      )
  ).length;

  // Search by repair ID, customer, phone, or laptop
  const filteredRepairs = repairs.filter((repair) => {
    const searchValue = search.toLowerCase();

    return [
      repair.repairId,
      repair.customer?.name,
      repair.customer?.phone,
      repair.device?.brand,
      repair.device?.model,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "Received":
        return "received";
      case "Diagnosing":
        return "diagnosing";
      case "Waiting for Parts":
        return "waiting";
      case "Repairing":
        return "repairing";
      case "Testing":
        return "testing";
      case "Ready for Pickup":
        return "ready";
      case "Completed":
        return "completed";
      default:
        return "default";
    }
  };

  const handleStatusUpdate = async (repair) => {
    const token = sessionStorage.getItem("repairTrackToken");

    if (!token) {
      navigate("/login");
      return;
    }

    const newStatus =
      statusDrafts[repair._id] ?? repair.repairStatus;

    if (newStatus === repair.repairStatus) {
      setError("Please select a different repair status.");
      setSuccess("");
      return;
    }

    try {
      setError("");
      setSuccess("");
      setUpdatingId(repair._id);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/repairs/${repair._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update repair status."
        );
      }

      await fetchRepairs(token);

      setStatusDrafts((previous) => ({
        ...previous,
        [repair._id]: newStatus,
      }));

      setSuccess(
        `Repair ${repair.repairId} updated to "${newStatus}" successfully.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("repairTrackToken");
    navigate("/login");
  };

  return (
    <div className="staff-dashboard">
      <header className="staff-header">
        <div className="staff-brand">
          <div className="staff-brand-icon">R</div>
          <div>
            <h1>RepairTrack</h1>
            <span>Repair Management System</span>
          </div>
        </div>

        <div className="staff-header-right">
          <div className="staff-user-info">
            <div className="staff-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
            <div>
              <strong>{user?.name || "Staff Member"}</strong>
              <span>{user?.role || "Staff"}</span>
            </div>
          </div>

          <button
            className="staff-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="staff-main">
        <section className="staff-welcome">
          <div>
            <p className="staff-eyebrow">STAFF WORKSPACE</p>
            <h2>Repair Management</h2>
            <p>
              Monitor repair requests and keep customers updated
              on their device repairs.
            </p>
          </div>
        </section>

        <section className="staff-stats">
          <div className="staff-stat-card">
            <span className="staff-stat-icon">▦</span>
            <div>
              <p>Total Repairs</p>
              <h3>{totalRepairs}</h3>
            </div>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">◷</span>
            <div>
              <p>Active Repairs</p>
              <h3>{activeRepairs}</h3>
            </div>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">✓</span>
            <div>
              <p>Ready for Pickup</p>
              <h3>{readyRepairs}</h3>
            </div>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">✔</span>
            <div>
              <p>Completed</p>
              <h3>{completedRepairs}</h3>
            </div>
          </div>
        </section>

        <section className="staff-repairs-section">
          <div className="staff-section-heading">
            <div>
              <h2>All Repair Records</h2>
              <p>View and manage customer repair requests.</p>
            </div>
            <span className="staff-record-count">
              {filteredRepairs.length} records
            </span>
          </div>

          <div className="staff-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by repair ID, customer, phone or laptop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {error && (
            <div className="staff-alert staff-alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="staff-alert staff-alert-success">
              {success}
            </div>
          )}

          {loading ? (
            <div className="staff-empty-state">
              <p>Loading repair records...</p>
            </div>
          ) : filteredRepairs.length === 0 ? (
            <div className="staff-empty-state">
              <div className="staff-empty-icon">⌕</div>
              <h3>No repair records found</h3>
              <p>
                {search
                  ? "Try searching with a different keyword."
                  : "There are currently no repair records available."}
              </p>
            </div>
          ) : (
            <div className="staff-repair-grid">
              {filteredRepairs.map((repair) => (
                <article
                  className="staff-repair-card"
                  key={repair._id}
                >
                  <div className="staff-card-top">
                    <div>
                      <span className="staff-card-label">
                        REPAIR ID
                      </span>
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

                  <div className="staff-card-details">
                    <div>
                      <span>Customer</span>
                      <strong>
                        {repair.customer?.name || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>
                        {repair.customer?.phone || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Laptop</span>
                      <strong>
                        {repair.device?.brand || ""}{" "}
                        {repair.device?.model || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Technician</span>
                      <strong>
                        {repair.technician?.name || "Not assigned"}
                      </strong>
                    </div>

                    <div className="staff-detail-full">
                      <span>Problem Description</span>
                      <strong>
                        {repair.problemDescription || "N/A"}
                      </strong>
                    </div>

                    <div>
                      <span>Received Date</span>
                      <strong>
                        {repair.receivedAt
                          ? new Date(
                              repair.receivedAt
                            ).toLocaleDateString()
                          : "N/A"}
                      </strong>
                    </div>
                  </div>

                  <div className="staff-card-update">
                    <label htmlFor={`status-${repair._id}`}>
                      Update Repair Status
                    </label>

                    <div className="staff-update-controls">
                      <select
                        id={`status-${repair._id}`}
                        value={
                          statusDrafts[repair._id] ??
                          repair.repairStatus
                        }
                        onChange={(e) =>
                          setStatusDrafts((previous) => ({
                            ...previous,
                            [repair._id]: e.target.value,
                          }))
                        }
                        disabled={updatingId === repair._id}
                      >
                        {repairStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => handleStatusUpdate(repair)}
                        disabled={updatingId === repair._id}
                      >
                        {updatingId === repair._id
                          ? "Updating..."
                          : "Update"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default StaffDashboard;
