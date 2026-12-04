import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  ClipboardList,
  History,
  Laptop,
  PackageSearch,
  ScanSearch,
  ShieldCheck,
  Store,
  UserRound,
  Wrench,
} from "lucide-react";
import "./Home.css";

const features = [
  {
    title: "Repair ID Tracking",
    body: "After signing in, look up any ticket with a Repair ID and the registered phone number.",
    icon: ScanSearch,
    tone: "a",
  },
  {
    title: "Repair Status Updates",
    body: "Follow each stage as the shop updates the ticket, from Received through to Completed.",
    icon: ClipboardList,
    tone: "b",
  },
  {
    title: "Email Notifications",
    body: "Important stage changes can notify customers by email, so fewer status calls are needed.",
    icon: Bell,
    tone: "c",
  },
  {
    title: "Repair History",
    body: "See the timeline of updates for a ticket so shops and customers share the same record.",
    icon: History,
    tone: "d",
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

const howSteps = [
  {
    num: "01",
    title: "Shop registers the laptop",
    body: "Staff log the device at intake and issue a unique Repair ID for the customer.",
  },
  {
    num: "02",
    title: "Technician updates progress",
    body: "As work moves forward, the shop updates the ticket through each repair stage.",
  },
  {
    num: "03",
    title: "Customer follows the journey",
    body: "After signing in, customers check live status with their Repair ID and registered phone number.",
  },
];

const faqs = [
  {
    q: "How can I track my laptop repair?",
    a: "Sign in to your customer account, open Track Repair, enter the Repair ID from your shop receipt, and add the phone number registered with that ticket.",
  },
  {
    q: "What information do I need to track my repair?",
    a: "You need the Repair ID issued by the shop and the registered phone number linked to that repair.",
  },
  {
    q: "How will I receive repair updates?",
    a: "After logging in, you can check live status on the Track Repair page. When enabled by the shop, important stage changes can also send an email notification.",
  },
  {
    q: "How do I know when my laptop is ready?",
    a: "When the ticket reaches Ready for Pickup or Completed, that stage appears in the timeline. If email updates are enabled, you may also receive a notification.",
  },
];

function Home() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="sc-home">
      <header className="sc-nav">
        <div className="sc-nav-inner">
          <Link to="/" className="sc-logo">
            RepairTrack
          </Link>

          <nav className="sc-nav-links" aria-label="Primary">
            <NavLink to="/features">Features</NavLink>
            <NavLink to="/how-it-works">How It Works</NavLink>
            <NavLink to="/track">Track Repair</NavLink>
          </nav>

          <div className="sc-nav-actions">
            <Link to="/login" className="sc-nav-login">
              Login
            </Link>
            <Link to="/register" className="sc-btn sc-btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="sc-hero">
        <div className="sc-hero-inner">
          <div className="sc-hero-copy">
            <p className="sc-eyebrow">Smart laptop repair tracking</p>
            <h1>
              Your laptop repair journey,{" "}
              <em>made visible.</em>
            </h1>
            <p className="sc-lead">
              RepairTrack helps shops keep every ticket clear and helps
              customers follow progress from intake to pickup—without chasing
              updates by phone.
            </p>
            <div className="sc-hero-actions">
              <Link to="/track" className="sc-btn sc-btn-primary">
                Track Your Repair
              </Link>
              <Link to="/features" className="sc-text-link">
                Explore Features
              </Link>
            </div>
          </div>

          <aside className="sc-hero-mock" aria-label="Sample repair tracking preview">
            <div className="sc-mock">
              <div className="sc-mock-head">
                <span>Repair status</span>
                <em>Sample preview</em>
              </div>
              <div className="sc-mock-id">
                <p>Repair ID</p>
                <strong>RT-SAMPLE-1042</strong>
              </div>
              <div className="sc-mock-status">
                <span>Current stage</span>
                <strong>Repairing</strong>
              </div>
              <div className="sc-mock-progress">
                <div className="sc-mock-bar">
                  <i style={{ width: "57%" }} />
                </div>
                <p>Stage 4 of 7 · Sample data only</p>
              </div>
              <ul className="sc-mock-stages">
                <li className="done">Received</li>
                <li className="done">Diagnosing</li>
                <li className="done">Waiting for Parts</li>
                <li className="active">Repairing</li>
                <li>Testing</li>
                <li>Ready for Pickup</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="sc-section sc-features">
        <div className="sc-wrap sc-features-layout">
          <header className="sc-section-intro">
            <p className="sc-eyebrow dark">Features</p>
            <h2>Everything about your repair, in one place.</h2>
            <p>
              Clear tracking tools for the moments that matter between drop-off
              and pickup.
            </p>
          </header>

          <div className="sc-feature-mosaic">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className={`tone-${feature.tone}`}>
                  <div className="sc-feature-icon">
                    <Icon size={20} strokeWidth={2} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sc-section sc-journey">
        <div className="sc-wrap">
          <header className="sc-section-intro wide">
            <p className="sc-eyebrow dark">Repair journey</p>
            <h2>Seven stages from drop-off to done.</h2>
            <p>
              Every ticket follows the same path, so shops and customers speak
              the same status language.
            </p>
          </header>

          <ol className="sc-timeline">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <li key={stage.name}>
                  <div className="sc-timeline-node">
                    <Icon size={16} strokeWidth={2} />
                  </div>
                  <div className="sc-timeline-copy">
                    <span>0{index + 1}</span>
                    <p>{stage.name}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="sc-section sc-benefits">
        <div className="sc-wrap sc-benefits-grid">
          <article className="sc-benefit lavender">
            <div className="sc-benefit-icon">
              <UserRound size={22} strokeWidth={2} />
            </div>
            <h3>For customers</h3>
            <p>
              Easily track repairs, review the timeline, and receive email
              updates when the shop sends stage notifications.
            </p>
            <ul>
              <li>Track with Repair ID and phone number</li>
              <li>View repair history on the ticket timeline</li>
              <li>Get notified when important stages change</li>
            </ul>
            <Link to="/track" className="sc-text-link dark">
              Track Your Repair
            </Link>
          </article>

          <article className="sc-benefit plum">
            <div className="sc-benefit-icon">
              <Store size={22} strokeWidth={2} />
            </div>
            <h3>For repair shops</h3>
            <p>
              Manage laptop records, update repair progress, and keep ticket
              information organized in one place.
            </p>
            <ul>
              <li>Register devices at intake</li>
              <li>Update statuses as work progresses</li>
              <li>Keep repair details easy to find</li>
            </ul>
            <Link to="/register" className="sc-text-link light">
              Get Started
            </Link>
          </article>
        </div>
      </section>

      <section className="sc-section sc-how">
        <div className="sc-wrap">
          <header className="sc-section-intro">
            <p className="sc-eyebrow dark">How it works</p>
            <h2>Three steps. No guessing.</h2>
          </header>

          <div className="sc-how-list">
            {howSteps.map((step) => (
              <article key={step.num}>
                <span>{step.num}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sc-section sc-faq">
        <div className="sc-wrap sc-faq-layout">
          <header className="sc-section-intro">
            <p className="sc-eyebrow dark">FAQ</p>
            <h2>Answers before you track.</h2>
            <p>
              Quick help for Repair IDs, phone verification, and email updates.
            </p>
          </header>

          <div className="sc-faq-list">
            {faqs.map((item, index) => {
              const open = openFaq === index;
              return (
                <div
                  key={item.q}
                  className={`sc-faq-item ${open ? "open" : ""}`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : index)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} />
                  </button>
                  {open ? <p>{item.a}</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sc-cta">
        <div className="sc-wrap sc-cta-inner">
          <p className="sc-eyebrow light">Stay connected</p>
          <h2>A better way to stay connected with your repair.</h2>
          <p>
            Check a ticket with your Repair ID, or create an account to work
            with RepairTrack in your shop.
          </p>
          <Link to="/track" className="sc-btn sc-btn-lavender">
            Track Your Repair
          </Link>
        </div>
      </section>

      <footer className="sc-footer">
        <div className="sc-wrap sc-footer-grid">
          <div>
            <Link to="/" className="sc-logo">
              RepairTrack
            </Link>
            <p>
              Laptop repair tracking for shops and the customers waiting on
              them.
            </p>
          </div>
          <nav aria-label="Footer">
            <h3>Explore</h3>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/track">Track Repair</Link>
          </nav>
          <nav aria-label="Account">
            <h3>Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
          </nav>
        </div>
        <div className="sc-wrap sc-footer-bottom">
          <span>© {new Date().getFullYear()} RepairTrack</span>
          <span>Repair status, made visible.</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;
