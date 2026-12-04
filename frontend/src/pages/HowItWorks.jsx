import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./MarketingPage.css";

const steps = [
  {
    number: "01",
    title: "Shop logs the laptop",
    body: "At intake, staff register the device, note the problem, and issue a unique Repair ID the customer can keep.",
  },
  {
    number: "02",
    title: "Customer tracks progress",
    body: "Anyone with the Repair ID and registered phone number can look up the ticket publicly, or follow it from the customer dashboard after signing in.",
  },
  {
    number: "03",
    title: "Staff update each stage",
    body: "As work moves from diagnosing to parts, repairing, testing, and ready for pickup, staff update the status in RepairTrack.",
  },
  {
    number: "04",
    title: "Updates land automatically",
    body: "Each stage change shows in the timeline. Email notifications can alert customers when something important changes.",
  },
];

const stages = [
  "Received",
  "Diagnosing",
  "Waiting for Parts",
  "Repairing",
  "Testing",
  "Ready for Pickup",
  "Completed",
];

function HowItWorks() {
  return (
    <main className="marketing-page">
      <SiteHeader />

      <section className="marketing-hero">
        <p className="marketing-kicker">How it works</p>
        <h1>Three steps from drop-off to done—plus clear stages in between.</h1>
        <p className="marketing-lead">
          Simple for the shop. Clear for the customer. No mystery about where
          the laptop sits in the queue.
        </p>
      </section>

      <section className="marketing-content">
        <ol className="marketing-steps">
          {steps.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <div>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="marketing-stages">
          <h2>The seven repair stages</h2>
          <p>
            Every ticket moves through the same visible pipeline so customers
            always know what “in progress” really means.
          </p>
          <ol>
            {stages.map((stage, index) => (
              <li key={stage}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {stage}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="marketing-cta">
        <div className="marketing-cta-inner">
          <h2>Ready to check a ticket?</h2>
          <p>Use your Repair ID and phone number on the tracking page.</p>
          <div className="marketing-cta-actions">
            <Link to="/track" className="marketing-btn marketing-btn-primary">
              Track a repair
            </Link>
            <Link
              to="/features"
              className="marketing-btn marketing-btn-secondary"
            >
              Explore features
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

export default HowItWorks;
