import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import "./Home.css";

const stages = [
  { label: "Received", state: "done" },
  { label: "Diagnosing", state: "done" },
  { label: "Parts", state: "done" },
  { label: "Repairing", state: "current" },
  { label: "Testing", state: "upcoming" },
  { label: "Ready", state: "upcoming" },
  { label: "Done", state: "upcoming" },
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

            <h1>Know where your laptop stands—before you call the shop.</h1>

            <p className="home-hero-lead">
              Live repair status from intake to pickup, with email alerts when
              anything changes.
            </p>

            <div className="home-hero-actions">
              <Link to="/track" className="home-btn home-btn-primary">
                Track a repair
              </Link>
              <Link to="/register" className="home-btn home-btn-secondary">
                Open customer portal
              </Link>
            </div>
          </div>

          <div className="home-hero-visual" aria-hidden="true">
            <div className="home-laptop">
              <div className="home-laptop-bezel">
                <div className="home-laptop-screen">
                  <div className="home-screen-top">
                    <span className="home-screen-id">RT-2026-4821</span>
                    <span className="home-screen-live">Live</span>
                  </div>

                  <p className="home-screen-device">Dell XPS 13 · Battery / board</p>

                  <div className="home-screen-status">
                    <strong>Repairing</strong>
                    <span>Stage 4 of 7</span>
                  </div>

                  <div className="home-screen-bar" role="presentation">
                    <span />
                  </div>

                  <ol className="home-screen-stages">
                    {stages.map((stage) => (
                      <li key={stage.label} className={stage.state}>
                        <i />
                        <span>{stage.label}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              <div className="home-laptop-base" />
            </div>
          </div>
        </div>
      </section>

      <section className="home-teasers">
        <Link to="/features" className="home-teaser">
          <span>Features</span>
          <strong>What RepairTrack does for shops and customers</strong>
          <em>Explore features →</em>
        </Link>
        <Link to="/how-it-works" className="home-teaser">
          <span>How it works</span>
          <strong>From drop-off to done in clear stages</strong>
          <em>See the flow →</em>
        </Link>
      </section>

      <section className="home-cta">
        <div className="home-cta-inner">
          <h2>Your laptop is in the shop. Your status shouldn’t be a mystery.</h2>
          <p>Enter a Repair ID and see the latest stage in seconds.</p>
          <Link to="/track" className="home-btn home-btn-primary">
            Track a repair
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

export default Home;
