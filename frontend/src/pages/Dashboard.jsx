
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [repairs, setRepairs] = useState([]);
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
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/repairs/my-repairs`,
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

        setRepairs(data.repairs || []);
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
      !["Ready for Pickup", "Completed"].includes(repair.repairStatus)
  ).length;

  const logout = () => {
    sessionStorage.removeItem("repairTrackToken");
    navigate("/login");
  };

  return (
    <main className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/" className="dashboard-brand">
          RepairTrack
        </Link>

        <div className="dashboard-nav-actions">
          <span>Customer Dashboard</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">CUSTOMER PORTAL</p>
            <h1>My Dashboard</h1>
            <p>View and manage your laptop repair progress.</p>
          </div>

          <Link to="/" className="track-new-button">
            Track a Repair
          </Link>
        </div>

        {loading ? (
          <p className="dashboard-message">Loading your repairs...</p>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Repairs</span>
                <h2>{repairs.length}</h2>
              </div>

              <div className="stat-card">
                <span>In Progress</span>
                <h2>{activeCount}</h2>
              </div>

              <div className="stat-card">
                <span>Ready for Pickup</span>
                <h2>{readyCount}</h2>
              </div>

              <div className="stat-card">
                <span>Completed</span>
                <h2>{completedCount}</h2>
              </div>
            </section>

            <section className="repairs-section">
              <h2>My Laptop Repairs</h2>

              {repairs.length === 0 ? (
                <div className="empty-dashboard">
                  <h3>No repairs found</h3>
                  <p>
                    Your registered laptop repairs will appear here.
                  </p>
                  <Link to="/">Track a Repair</Link>
                </div>
              ) : (
                <div className="repair-list">
                  {repairs.map((repair) => (
                    <article className="repair-card" key={repair._id}>
                      <div className="repair-card-top">
                        <div>
                          <small>REPAIR ID</small>
                          <h3>{repair.repairId}</h3>
                        </div>

                        <span className="status">
                          {repair.repairStatus}
                        </span>
                      </div>

                      <div className="repair-card-details">
                        <p>
                          <strong>Laptop:</strong>{" "}
                          {repair.device
                            ? `${repair.device.brand} ${repair.device.model}`
                            : "Not available"}
                        </p>

                        <p>
                          <strong>Problem:</strong>{" "}
                          {repair.problemDescription}
                        </p>

                        <p>
                          <strong>Received:</strong>{" "}
                          {repair.receivedAt
                            ? new Date(
                                repair.receivedAt
                              ).toLocaleDateString()
                            : "Not available"}
                        </p>

                        <p>
                          <strong>Estimated Duration:</strong>{" "}
                          {repair.estimatedDuration != null
                            ? `${repair.estimatedDuration} hours`
                            : "Not available"}
                        </p>
                      </div>

                      <Link
                        to="/"
                        state={{ repairId: repair.repairId }}
                        className="repair-view-link"
                      >
                        View Repair Tracking
                      </Link>
                    </article>
                  ))}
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
