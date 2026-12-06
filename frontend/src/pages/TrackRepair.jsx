import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./TrackRepair.css";

const API_URL = import.meta.env.VITE_API_URL;

const repairStatuses = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
  "Ready for Pickup",
  "Completed",
];

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString();
}

function TrackRepair() {
  const location = useLocation();
  const navigate = useNavigate();

  const [repairId, setRepairId] = useState(
    location.state?.repairId || ""
  );

  const [phone, setPhone] = useState(location.state?.phone || "");
  const [repair, setRepair] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Track repair using Repair ID and registered phone number
  const trackRepair = async (e) => {
    e.preventDefault();

    const token = sessionStorage.getItem("repairTrackToken");

    if (!token) {
      navigate("/login", {
        state: {
          from: "/track",
          repairId: repairId.trim(),
          phone: phone.trim(),
        },
      });
      return;
    }

    setLoading(true);
    setError("");
    setRepair(null);

    try {
      const response = await fetch(`${API_URL}/repairs/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          repairId: repairId.trim(),
          phone: phone.trim(),
        }),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("repairTrackToken");
        navigate("/login", {
          state: {
            from: "/track",
            repairId: repairId.trim(),
            phone: phone.trim(),
          },
        });
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to track repair."
        );
      }

      setRepair(data.repair);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentStatusIndex = repair
    ? repairStatuses.indexOf(repair.repairStatus)
    : -1;

  return (
    <main className="page track-page">
      <SiteHeader />

      <section className="hero">
        <p className="eyebrow">Laptop repair tracking</p>

        <h1>Track Your Laptop Repair</h1>

        <p>
          Check your repair progress anytime using your Repair ID
          and registered phone number.
        </p>
      </section>

      {/* Tracking Form */}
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

        {/* Repair Result */}
        {repair && (
          <div className="result">
            {/* Repair Header */}
            <div className="result-header">
              <div>
                <small>REPAIR ID</small>
                <h3>{repair.repairId}</h3>
              </div>

              <span className="status">
                {repair.repairStatus}
              </span>
            </div>

            {/* Repair Details */}
            <div className="details">
              <p>
                <strong>Customer:</strong>{" "}
                {repair.customerName || "Not available"}
              </p>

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

              {repair.issueCategory ? (
                <p>
                  <strong>Issue Category:</strong> {repair.issueCategory}
                </p>
              ) : null}

              <p>
                <strong>Current Status:</strong>{" "}
                {repair.repairStatus}
              </p>

              <p>
                <strong>Received:</strong>{" "}
                {formatDate(repair.receivedAt)}
              </p>

              {repair.estimatedCompletionDate ? (
                <p>
                  <strong>Estimated Completion:</strong>{" "}
                  {formatDate(repair.estimatedCompletionDate)}
                  <br />
                  <small>
                    This is an estimate only and may change.
                  </small>
                </p>
              ) : null}

              {repair.completedAt && (
                <p>
                  <strong>Completed:</strong>{" "}
                  {formatDate(repair.completedAt)}
                </p>
              )}
            </div>

            <hr />

            {/* Visual Repair Progress */}
            <section className="tracking-progress-section">
              <h3>Repair Progress</h3>

              <p className="tracking-progress-description">
                Follow the progress of your laptop repair.
              </p>

              <div className="tracking-progress">
                {repairStatuses.map((status, index) => {
                  const completed =
                    currentStatusIndex > index;

                  const current =
                    currentStatusIndex === index;

                  return (
                    <div
                      key={status}
                      className={`tracking-progress-step ${
                        completed ? "completed" : ""
                      } ${current ? "current" : ""}`}
                    >
                      <span className="tracking-progress-dot">
                        {completed ? "✓" : index + 1}
                      </span>

                      <span className="tracking-progress-label">
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <hr />

            {/* Repair History */}
            <section className="tracking-history-section">
              <h3 className="history-title">
                Repair Status History
              </h3>

              {repair.history?.length > 0 ? (
                <div className="timeline">
                  {repair.history.map((item, index) => (
                    <div
                      className="timeline-item"
                      key={item._id || index}
                    >
                      <div className="timeline-dot" />

                      <div>
                        <strong>
                          {item.previousStatus
                            ? `${item.previousStatus} → ${item.newStatus}`
                            : item.newStatus}
                        </strong>

                        <p>
                          {formatDate(item.createdAt)}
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
            </section>
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  );
}

export default TrackRepair;
