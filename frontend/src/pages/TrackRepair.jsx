import { useState } from "react";
import { useLocation } from "react-router-dom";
import "../App.css";



function App() {
  const location = useLocation();
 const [repairId, setRepairId] = useState(
  location.state?.repairId || ""
);
  const [phone, setPhone] = useState("");
  const [repair, setRepair] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const trackRepair = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setRepair(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/repairs/track`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            repairId,
            phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to track repair.");
      }

      setRepair(data.repair);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <header className="navbar">
        <h2>RepairTrack</h2>
        <span>Customer Portal</span>
      </header>

      <section className="hero">
        <p className="eyebrow">LAPTOP REPAIR TRACKING</p>
        <h1>Track Your Laptop Repair</h1>
        <p>
          Check your repair progress anytime using your Repair ID
          and registered phone number.
        </p>
      </section>

      <section className="tracking-card">
        <h2>Track Your Repair</h2>
        <p className="subtitle">
          Enter the details provided by your repair shop.
        </p>

        <form onSubmit={trackRepair}>
          <label>Repair ID</label>
          <input
            type="text"
            placeholder="Example: RT-20261130-ABC123"
            value={repairId}
            onChange={(e) => setRepairId(e.target.value)}
            required
          />

          <label>Registered Phone Number</label>
          <input
            type="tel"
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Checking..." : "Track Repair"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {repair && (
          <div className="result">
            <div className="result-header">
              <div>
                <small>REPAIR ID</small>
                <h3>{repair.repairId}</h3>
              </div>
              <span className="status">{repair.repairStatus}</span>
            </div>

            <div className="details">
              <p>
                <strong>Customer:</strong> {repair.customerName}
              </p>
              <p>
                <strong>Laptop:</strong>{" "}
                {repair.device
                  ? `${repair.device.brand} ${repair.device.model}`
                  : "Not available"}
              </p>
              <p>
                <strong>Problem:</strong> {repair.problemDescription}
              </p>
              <p>
                <strong>Estimated Duration:</strong>{" "}
                {repair.estimatedDuration != null
                  ? `${repair.estimatedDuration} hours`
                  : "Not available"}
              </p>
              <p>
                <strong>Received:</strong>{" "}
                {repair.receivedAt
                  ? new Date(repair.receivedAt).toLocaleDateString()
                  : "Not available"}
              </p>
              {repair.completedAt && (
                <p>
                  <strong>Completed:</strong>{" "}
                  {new Date(repair.completedAt).toLocaleDateString()}
                </p>
              )}
            </div>

            <h3 className="history-title">Repair Progress</h3>

            {repair.history?.length > 0 ? (
              <div className="timeline">
                {repair.history.map((item, index) => (
                  <div className="timeline-item" key={index}>
                    <div className="timeline-dot" />
                    <div>
                      <strong>{item.newStatus}</strong>
                      <p>
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-history">
                No status updates have been recorded yet.
              </p>
            )}
          </div>
        )}
      </section>

      <footer>
        <p>© {new Date().getFullYear()} RepairTrack. All rights reserved.</p>
      </footer>
    </main>
  );
}

export default App;
