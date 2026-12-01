
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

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
  const [notes, setNotes] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch repairs from backend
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

  // Verify logged-in user and load repairs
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

  // Search repairs by Repair ID
  const filteredRepairs = repairs.filter((repair) =>
    repair.repairId?.toLowerCase().includes(search.toLowerCase())
  );

  // Update repair status
  const handleStatusUpdate = async (repair) => {
    const token = sessionStorage.getItem("repairTrackToken");

    const newStatus =
      statusDrafts[repair._id] ?? repair.repairStatus;

    const note = notes[repair._id] || "";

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
            note,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update repair status.");
      }

      // Refresh repair records
      await fetchRepairs(token);

      // Clear the update note
      setNotes((previous) => ({
        ...previous,
        [repair._id]: "",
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

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("repairTrackToken");
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>RepairTrack Staff Dashboard</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <h2>Repair Management</h2>

      {user && <p>Logged in as: {user.role}</p>}

      <input
        type="text"
        placeholder="Search by Repair ID"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p>Loading repairs...</p>}

      {error && <p className="error-message">{error}</p>}

      {success && <p className="success-message">{success}</p>}

      {!loading && !error && filteredRepairs.length === 0 && (
        <p>No repair records found.</p>
      )}

      <div className="repair-list">
        {filteredRepairs.map((repair) => (
          <div className="repair-card" key={repair._id}>
            <h3>{repair.repairId}</h3>

            <p>
              <strong>Current Status:</strong>{" "}
              {repair.repairStatus}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {repair.customer?.name || "N/A"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {repair.customer?.phone || "N/A"}
            </p>

            <p>
              <strong>Laptop:</strong>{" "}
              {repair.device?.brand} {repair.device?.model}
            </p>

            <p>
              <strong>Problem:</strong>{" "}
              {repair.problemDescription}
            </p>

            <p>
              <strong>Technician:</strong>{" "}
              {repair.technician?.name || "Not assigned"}
            </p>

            <p>
              <strong>Received:</strong>{" "}
              {new Date(repair.receivedAt).toLocaleDateString()}
            </p>

            <hr />

            <h4>Update Repair Status</h4>

            <label>Select New Status</label>

            <select
              value={
                statusDrafts[repair._id] ?? repair.repairStatus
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

            <label>Update Note (Optional)</label>

            <textarea
              placeholder="Enter repair progress details..."
              value={notes[repair._id] || ""}
              onChange={(e) =>
                setNotes((previous) => ({
                  ...previous,
                  [repair._id]: e.target.value,
                }))
              }
              disabled={updatingId === repair._id}
            />

            <button
              onClick={() => handleStatusUpdate(repair)}
              disabled={updatingId === repair._id}
            >
              {updatingId === repair._id
                ? "Updating..."
                : "Update Status"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StaffDashboard;
