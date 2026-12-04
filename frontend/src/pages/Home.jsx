import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./Home.css";

const pipeline = [
  "Received",
  "Diagnosing",
  "Parts",
  "Repairing",
  "Testing",
  "Ready",
  "Completed",
];

const values = [
  {
    title: "Public repair tracking",
    body: "Customers check status with a Repair ID and phone number—no account required for a quick lookup.",
  },
  {
    title: "Live stage updates",
    body: "Staff move tickets through seven clear stages so “in progress” always means something specific.",
  },
  {
    title: "Email notifications",
    body: "Important status changes can reach customers automatically when a repair moves forward.",
  },
];

const steps = [
  {
    num: "01",
    title: "Log the laptop",
    body: "The shop registers the device and issues a Repair ID at intake.",
  },
  {
    num: "02",
    title: "Track the ticket",
    body: "Customers follow progress publicly or from their dashboard.",
  },
  {
    num: "03",
    title: "Stay notified",
    body: "Stage changes appear in history and can trigger email alerts.",
  },
];

function Home() {
  return (
    <main className="home-page">
      <SiteHeader />

      <section className="home-hero" aria-labelledby="home-hero-brand">
        <div className="home-hero-atmosphere" aria-hidden="true" />

        <div className="home-hero-shell">
          <div className="home-hero-copy">
            <p id="home-hero-brand" className="home-hero-brand">
              <span>Repair</span>Track
            </p>

            <h1>Know where the repair stands.</h1>

            <p className="home-hero-lead">
              Live laptop repair tracking from intake to pickup—clear stages,
              clear updates.
            </p>

            <div className="home-hero-actions">
              <Link to="/track" className="home-btn home-btn-primary">
                Track a repair
              </Link>
              <Link to="/register" className="home-btn home-btn-secondary">
                Create account
              </Link>
            </div>
          </div>

          <div className="home-hero-visual" aria-hidden="true">
            <div className="home-status-card">
              <div className="home-status-top">
                <span>RT-2026-4821</span>
                <em>Live</em>
              </div>

              <p className="home-status-device">Dell XPS 13</p>

              <p className="home-status-label">Current stage</p>
              <h2 className="home-status-stage">Repairing</h2>

              <div className="home-status-bar">
                <span />
              </div>

              <ul className="home-status-steps">
                {["Received", "Diagnosing", "Parts", "Repairing"].map(
                  (stage, index) => (
                    <li
                      key={stage}
                      className={index < 3 ? "done" : "current"}
                    >
                      {stage}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="home-pipeline" aria-label="Repair stages">
        <div className="home-pipeline-inner">
          <p>Seven stages. One clear path.</p>
          <ol>
            {pipeline.map((stage, index) => (
              <li key={stage}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {stage}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-value">
        <div className="home-value-intro">
          <h2>Built for the gap between drop-off and pickup.</h2>
          <p>
            RepairTrack replaces “any update yet?” calls with a shared status
            trail both the shop and the customer can trust.
          </p>
        </div>

        <div className="home-value-grid">
          {values.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-proof">
        <div className="home-proof-copy">
          <h2>Every status change leaves a clear trail.</h2>
          <p>
            When a technician moves a ticket forward, RepairTrack records the
            update, shows it in the timeline, and can notify the customer by
            email—so nobody is left guessing what happened last.
          </p>
          <Link to="/how-it-works" className="home-proof-link">
            See how tracking works →
          </Link>
        </div>

        <ol className="home-proof-timeline" aria-hidden="true">
          <li>
            <span>09:14 AM</span>
            <strong>Received</strong>
            <p>Laptop logged at intake with Repair ID RT-2026-4821.</p>
          </li>
          <li>
            <span>11:05 AM</span>
            <strong>Diagnosing → Waiting for Parts</strong>
            <p>Issue confirmed. Replacement battery ordered.</p>
          </li>
          <li className="current">
            <span>10:42 AM</span>
            <strong>Waiting for Parts → Repairing</strong>
            <p>Parts arrived. Technician started the repair.</p>
          </li>
        </ol>
      </section>

      <section className="home-process">
        <div className="home-process-intro">
          <h2>How RepairTrack runs day to day</h2>
          <p>Three moves. Clear ownership. No status fog.</p>
        </div>

        <ol className="home-process-list">
          {steps.map((step) => (
            <li key={step.num}>
              <span>{step.num}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="home-process-links">
          <Link to="/features">Explore features</Link>
          <Link to="/how-it-works">Full walkthrough</Link>
        </div>
      </section>

      <section className="home-cta">
        <div className="home-cta-inner">
          <div>
            <h2>Your laptop is in the shop. Your status shouldn’t be a mystery.</h2>
            <p>Enter a Repair ID and see the latest stage in seconds.</p>
          </div>
          <div className="home-cta-actions">
            <Link to="/track" className="home-btn home-btn-light">
              Track a repair
            </Link>
            <Link to="/register" className="home-btn home-btn-outline">
              Create account
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

export default Home;
