
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <main className="home-page">
      <header className="home-navbar">
        <Link to="/" className="home-brand">
          <span className="home-brand-icon">R</span>
          RepairTrack
        </Link>

        <nav className="home-nav-links">
          <Link to="/">Home</Link>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <div className="home-nav-actions">
          <Link to="/login" className="home-login-link">
            Login
          </Link>
          <Link to="/register" className="home-register-link">
            Get Started
          </Link>
        </div>
      </header>

      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-hero-label">
            SMART LAPTOP REPAIR TRACKING
          </span>

          <h1>
            Your Laptop Repair,
            <span> Tracked Every Step.</span>
          </h1>

          <p>
            Stay informed about your laptop repair without repeatedly
            calling or visiting the repair shop. Track progress,
            view status updates, and receive email notifications.
          </p>

          <div className="home-hero-actions">
            <Link to="/track" className="home-primary-button">
              Track Your Repair →
            </Link>

            <Link to="/register" className="home-secondary-button">
              Create an Account
            </Link>
          </div>

          <div className="home-hero-note">
            <span>✓</span>
            Easy tracking · Real-time status updates · Email notifications
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="home-preview-card">
            <div className="home-preview-header">
              <div>
                <small>REPAIR OVERVIEW</small>
                <h3>Repair Status</h3>
              </div>
              <span className="home-preview-icon">⌘</span>
            </div>

            <div className="home-preview-status">
              <span className="home-preview-dot"></span>
              Repair in Progress
            </div>

            <div className="home-preview-device">
              <div className="home-laptop-icon">▱</div>
              <div>
                <strong>Laptop Repair</strong>
                <small>Device service tracking</small>
              </div>
            </div>

            <div className="home-preview-progress">
              <div className="home-preview-progress-heading">
                <strong>Repair Progress</strong>
                <span>4 of 7 stages</span>
              </div>
              <div className="home-preview-progress-bar">
                <span></span>
              </div>
            </div>

            <div className="home-preview-steps">
              <div className="done">✓ <span>Received</span></div>
              <div className="done">✓ <span>Diagnosing</span></div>
              <div className="done">✓ <span>Parts checked</span></div>
              <div className="active">● <span>Repairing</span></div>
            </div>
          </div>

          <div className="home-floating-card">
            <span>✓</span>
            <div>
              <strong>Stay Updated</strong>
              <small>Get email notifications</small>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features" id="features">
        <div className="home-section-heading">
          <span>OUR FEATURES</span>
          <h2>Repair Tracking Made Simple</h2>
          <p>
            Everything you need to stay informed throughout your
            laptop repair journey.
          </p>
        </div>

        <div className="home-feature-grid">
          <article className="home-feature-card">
            <div className="home-feature-icon">⌕</div>
            <h3>Easy Repair Tracking</h3>
            <p>
              Check your repair progress using your unique Repair ID
              and registered phone number.
            </p>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">◷</div>
            <h3>Status Updates</h3>
            <p>
              Follow each stage of your laptop repair, from receiving
              the device to completion.
            </p>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">✉</div>
            <h3>Email Notifications</h3>
            <p>
              Receive email updates when the repair team changes
              your repair status.
            </p>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">▤</div>
            <h3>Repair History</h3>
            <p>
              Review previous repair status updates from your
              customer dashboard.
            </p>
          </article>
        </div>
      </section>

      <section className="home-how" id="how-it-works">
        <div className="home-section-heading">
          <span>HOW IT WORKS</span>
          <h2>Three Simple Steps</h2>
          <p>Stay connected with your laptop repair from start to finish.</p>
        </div>

        <div className="home-how-grid">
          <article>
            <span>01</span>
            <h3>Register Your Repair</h3>
            <p>
              The repair shop registers your laptop and creates
              a unique Repair ID.
            </p>
          </article>

          <article>
            <span>02</span>
            <h3>Track Progress</h3>
            <p>
              Use your Repair ID and phone number or sign in to
              your customer account.
            </p>
          </article>

          <article>
            <span>03</span>
            <h3>Get Notified</h3>
            <p>
              Receive email notifications as your repair moves
              through its different stages.
            </p>
          </article>
        </div>
      </section>

      <section className="home-cta">
        <h2>Keep Track of Your Laptop Repair</h2>
        <p>
          Access your repair information and stay updated with RepairTrack.
        </p>
        <Link to="/track">Track Your Repair →</Link>
      </section>

      <footer className="home-footer">
        <Link to="/" className="home-brand">
          <span className="home-brand-icon">R</span>
          RepairTrack
        </Link>

        <p>
          Simplifying laptop repair tracking and customer communication.
        </p>

        <span>© {new Date().getFullYear()} RepairTrack. All rights reserved.</span>
      </footer>
    </main>
  );
}

export default Home;
