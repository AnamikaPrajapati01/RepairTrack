import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./MarketingPage.css";

const features = [
  {
    title: "Track with Repair ID",
    body: "Signed-in customers look up progress with their Repair ID and registered phone number—no phone tag with the front desk.",
  },
  {
    title: "Seven clear stages",
    body: "From Received to Completed, every status change is visible so nobody wonders if the laptop is still sitting on a shelf.",
  },
  {
    title: "Email when it matters",
    body: "Status updates can trigger notifications so customers learn about parts delays or ready-for-pickup without chasing the shop.",
  },
  {
    title: "Customer dashboard",
    body: "Signed-in customers see all of their repairs, current stage, and status history in one place.",
  },
  {
    title: "Staff repair management",
    body: "Technicians and admins search tickets, update stages, and keep the customer-facing timeline accurate.",
  },
  {
    title: "Repair history timeline",
    body: "Each change is recorded so shops and customers can review what happened and when.",
  },
];

function Features() {
  return (
    <main className="marketing-page">
      <SiteHeader />

      <section className="marketing-hero">
        <p className="marketing-kicker">Features</p>
        <h1>Built for the waiting game after drop-off.</h1>
        <p className="marketing-lead">
          RepairTrack keeps customers informed while technicians move devices
          through diagnosis, parts, repair, and pickup.
        </p>
      </section>

      <section className="marketing-content">
        <ul className="marketing-feature-grid">
          {features.map((feature) => (
            <li key={feature.title}>
              <h2>{feature.title}</h2>
              <p>{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="marketing-cta">
        <div className="marketing-cta-inner">
          <h2>See a repair status in seconds.</h2>
          <p>Enter a Repair ID and phone number on the tracking page.</p>
          <div className="marketing-cta-actions">
            <Link to="/track" className="marketing-btn marketing-btn-primary">
              Track a repair
            </Link>
            <Link
              to="/how-it-works"
              className="marketing-btn marketing-btn-secondary"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

export default Features;
