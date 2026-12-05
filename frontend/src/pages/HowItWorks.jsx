import { Link } from "react-router-dom";
import {
  Bell,
  ClipboardList,
  Laptop,
  PackageSearch,
  ScanSearch,
  ShieldCheck,
  Store,
  UserRound,
  Wrench,
} from "lucide-react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    title: "Shop registers the laptop",
    body: "At intake, staff log the device, note the problem, and issue a unique Repair ID the customer can keep.",
    icon: Store,
    tone: "mist",
  },
  {
    number: "02",
    title: "Technician updates progress",
    body: "As work moves through diagnosis, parts, repair, and testing, staff update the ticket stage in RepairTrack.",
    icon: Wrench,
    tone: "lavender",
  },
  {
    number: "03",
    title: "Customer follows the journey",
    body: "After signing in, customers check live status with their Repair ID and phone number, or from the dashboard.",
    icon: UserRound,
    tone: "white",
  },
  {
    number: "04",
    title: "Updates stay visible",
    body: "Each stage change appears in the timeline. When enabled, email notifications can alert customers about important changes.",
    icon: Bell,
    tone: "plum",
  },
];

const stages = [
  { name: "Received", icon: PackageSearch },
  { name: "Diagnosing", icon: ScanSearch },
  { name: "Waiting for Parts", icon: PackageSearch },
  { name: "Repairing", icon: Wrench },
  { name: "Testing", icon: ShieldCheck },
  { name: "Ready for Pickup", icon: Laptop },
  { name: "Completed", icon: ClipboardList },
];

function HowItWorks() {
  return (
    <main className="hiw-page">
      <SiteHeader />

      <section className="hiw-section">
        <div className="hiw-wrap">
          <header className="hiw-section-head">
            <p className="hiw-eyebrow">How it works</p>
            <h1>Four steps that keep everyone aligned.</h1>
            <p>
              RepairTrack gives shops a simple way to update progress and gives
              customers a clear view of where their laptop stands.
            </p>
          </header>

          <div className="hiw-steps">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.number} className={`tone-${step.tone}`}>
                  <div className="hiw-step-top">
                    <span>{step.number}</span>
                    <div className="hiw-step-icon">
                      <Icon size={18} strokeWidth={2} />
                    </div>
                  </div>
                  <h2>{step.title}</h2>
                  <p>{step.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hiw-section hiw-section-mist">
        <div className="hiw-wrap">
          <header className="hiw-section-head wide">
            <p className="hiw-eyebrow">Repair stages</p>
            <h2>Seven stages from received to completed.</h2>
            <p>
              Every ticket follows the same path, so “in progress” always means
              something specific.
            </p>
          </header>

          <ol className="hiw-timeline">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <li key={stage.name}>
                  <div className="hiw-timeline-node">
                    <Icon size={16} strokeWidth={2} />
                  </div>
                  <div>
                    <span>0{index + 1}</span>
                    <p>{stage.name}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="hiw-cta">
        <div className="hiw-wrap hiw-cta-inner">
          <p className="hiw-eyebrow light">Ready when you are</p>
          <h2>Check a ticket when you need an update.</h2>
          <p>
            Sign in, enter your Repair ID and phone number, and follow the
            latest stage.
          </p>
          <div className="hiw-cta-actions">
            <Link to="/track" className="hiw-btn hiw-btn-lavender">
              Track Your Repair
            </Link>
            <Link to="/features" className="hiw-text-link light">
              Explore Features
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

export default HowItWorks;
